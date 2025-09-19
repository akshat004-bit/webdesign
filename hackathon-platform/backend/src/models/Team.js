const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Team name is required'],
    trim: true,
    maxlength: [100, 'Team name cannot exceed 100 characters'],
    unique: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Team description cannot exceed 500 characters']
  },
  teamCode: {
    type: String,
    unique: true,
    default: () => uuidv4().slice(0, 8).toUpperCase(),
    immutable: true
  },
  leader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Team must have a leader']
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  maxMembers: {
    type: Number,
    default: 4,
    min: [1, 'Team must allow at least 1 member'],
    max: [6, 'Team cannot exceed 6 members']
  },
  theme: {
    type: String,
    enum: ['web-development', 'mobile-apps', 'ai-ml', 'blockchain', 'iot', 'cybersecurity', 'fintech', 'healthtech', 'edtech', 'open-innovation'],
    required: [true, 'Team must select a theme']
  },
  skills: [{
    type: String,
    trim: true
  }],
  lookingFor: [{
    type: String,
    trim: true
  }],
  projectIdea: {
    type: String,
    trim: true,
    maxlength: [1000, 'Project idea cannot exceed 1000 characters']
  },
  submission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission'
  },
  inviteLink: {
    type: String,
    default: function() {
      return `${process.env.FRONTEND_URL || 'http://localhost:3000'}/join-team/${this.teamCode}`;
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  submissionDate: Date,
  score: {
    total: {
      type: Number,
      default: 0
    },
    criteria: {
      innovation: { type: Number, default: 0 },
      technical: { type: Number, default: 0 },
      design: { type: Number, default: 0 },
      presentation: { type: Number, default: 0 },
      impact: { type: Number, default: 0 }
    },
    judgedBy: [{
      judge: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      scores: {
        innovation: Number,
        technical: Number,
        design: Number,
        presentation: Number,
        impact: Number
      },
      comments: String,
      submittedAt: { type: Date, default: Date.now }
    }]
  },
  rank: {
    type: Number,
    default: null
  },
  achievements: [{
    title: String,
    description: String,
    awardedAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Indexes for better performance
teamSchema.index({ teamCode: 1 });
teamSchema.index({ leader: 1 });
teamSchema.index({ theme: 1 });
teamSchema.index({ 'score.total': -1 });
teamSchema.index({ isActive: 1 });

// Virtual for member count
teamSchema.virtual('memberCount').get(function() {
  return this.members.length + 1; // +1 for the leader
});

// Virtual for available spots
teamSchema.virtual('availableSpots').get(function() {
  return this.maxMembers - this.memberCount;
});

// Virtual for is full
teamSchema.virtual('isFull').get(function() {
  return this.memberCount >= this.maxMembers;
});

// Method to add member
teamSchema.methods.addMember = async function(userId) {
  if (this.isFull) {
    throw new Error('Team is already full');
  }
  
  if (this.members.includes(userId) || this.leader.equals(userId)) {
    throw new Error('User is already in this team');
  }
  
  this.members.push(userId);
  await this.save();
  
  // Update user's team reference
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(userId, { team: this._id });
  
  return this;
};

// Method to remove member
teamSchema.methods.removeMember = async function(userId) {
  const memberIndex = this.members.indexOf(userId);
  
  if (memberIndex === -1) {
    throw new Error('User is not a member of this team');
  }
  
  this.members.splice(memberIndex, 1);
  await this.save();
  
  // Remove team reference from user
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(userId, { $unset: { team: 1 } });
  
  return this;
};

// Method to check if user is member or leader
teamSchema.methods.hasMember = function(userId) {
  return this.leader.equals(userId) || this.members.some(memberId => memberId.equals(userId));
};

// Method to calculate average score
teamSchema.methods.calculateAverageScore = function() {
  if (this.score.judgedBy.length === 0) return 0;
  
  const totals = {
    innovation: 0,
    technical: 0,
    design: 0,
    presentation: 0,
    impact: 0
  };
  
  this.score.judgedBy.forEach(judge => {
    Object.keys(totals).forEach(criteria => {
      totals[criteria] += judge.scores[criteria] || 0;
    });
  });
  
  const judgeCount = this.score.judgedBy.length;
  const averages = {};
  
  Object.keys(totals).forEach(criteria => {
    averages[criteria] = totals[criteria] / judgeCount;
  });
  
  this.score.criteria = averages;
  this.score.total = (averages.innovation + averages.technical + averages.design + 
                     averages.presentation + averages.impact) / 5;
  
  return this.score.total;
};

// Static method to find team by code
teamSchema.statics.findByCode = function(code) {
  return this.findOne({ teamCode: code.toUpperCase(), isActive: true });
};

// Static method to get leaderboard
teamSchema.statics.getLeaderboard = function(limit = 10) {
  return this.find({ isActive: true, submission: { $exists: true } })
    .populate('leader', 'firstName lastName email university')
    .populate('members', 'firstName lastName email university')
    .sort({ 'score.total': -1, submissionDate: 1 })
    .limit(limit);
};

// Pre-save middleware to ensure leader is not in members array
teamSchema.pre('save', function(next) {
  if (this.members.includes(this.leader)) {
    this.members = this.members.filter(member => !member.equals(this.leader));
  }
  next();
});

// Pre-remove middleware to clean up references
teamSchema.pre('remove', async function(next) {
  try {
    const User = mongoose.model('User');
    
    // Remove team reference from all members
    await User.updateMany(
      { _id: { $in: [...this.members, this.leader] } },
      { $unset: { team: 1 } }
    );
    
    next();
  } catch (error) {
    next(error);
  }
});

// Ensure virtual fields are included in JSON output
teamSchema.set('toJSON', { virtuals: true });
teamSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Team', teamSchema);