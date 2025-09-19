const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'Submission must belong to a team']
  },
  projectTitle: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
    maxlength: [150, 'Project title cannot exceed 150 characters']
  },
  description: {
    type: String,
    required: [true, 'Project description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  problemStatement: {
    type: String,
    required: [true, 'Problem statement is required'],
    trim: true,
    maxlength: [1000, 'Problem statement cannot exceed 1000 characters']
  },
  solution: {
    type: String,
    required: [true, 'Solution description is required'],
    trim: true,
    maxlength: [2000, 'Solution cannot exceed 2000 characters']
  },
  techStack: [{
    type: String,
    trim: true,
    required: true
  }],
  codeSubmissions: [{
    language: {
      type: String,
      required: true,
      enum: ['javascript', 'python', 'java', 'cpp', 'c', 'go', 'rust', 'typescript', 'php', 'ruby', 'swift', 'kotlin']
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
      maxlength: [50000, 'Code cannot exceed 50,000 characters']
    },
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    executionResult: {
      status: String,
      output: String,
      error: String,
      executionTime: Number,
      memoryUsed: Number,
      submittedAt: { type: Date, default: Date.now }
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  githubRepo: {
    type: String,
    trim: true,
    match: [/^https?:\/\/github\.com\/.+/, 'Please provide a valid GitHub repository URL']
  },
  liveDemo: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL for live demo']
  },
  videoDemo: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL for video demo']
  },
  presentationSlides: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL for presentation slides']
  },
  documentation: {
    type: String,
    trim: true,
    maxlength: [5000, 'Documentation cannot exceed 5000 characters']
  },
  challenges: {
    type: String,
    trim: true,
    maxlength: [1000, 'Challenges section cannot exceed 1000 characters']
  },
  achievements: {
    type: String,
    trim: true,
    maxlength: [1000, 'Achievements section cannot exceed 1000 characters']
  },
  futureEnhancements: {
    type: String,
    trim: true,
    maxlength: [1000, 'Future enhancements section cannot exceed 1000 characters']
  },
  theme: {
    type: String,
    enum: ['web-development', 'mobile-apps', 'ai-ml', 'blockchain', 'iot', 'cybersecurity', 'fintech', 'healthtech', 'edtech', 'open-innovation'],
    required: [true, 'Submission must specify a theme']
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under-review', 'judged', 'disqualified'],
    default: 'draft'
  },
  submittedAt: {
    type: Date,
    default: null
  },
  finalizedAt: {
    type: Date,
    default: null
  },
  isLate: {
    type: Boolean,
    default: false
  },
  feedback: [{
    judge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: {
      type: String,
      maxlength: [1000, 'Feedback cannot exceed 1000 characters']
    },
    score: {
      innovation: {
        type: Number,
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100']
      },
      technical: {
        type: Number,
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100']
      },
      design: {
        type: Number,
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100']
      },
      presentation: {
        type: Number,
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100']
      },
      impact: {
        type: Number,
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100']
      }
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  averageScore: {
    type: Number,
    default: 0,
    min: [0, 'Average score cannot be negative'],
    max: [100, 'Average score cannot exceed 100']
  },
  totalViews: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  files: [{
    originalName: String,
    fileName: String,
    filePath: String,
    fileSize: Number,
    mimeType: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
submissionSchema.index({ team: 1 });
submissionSchema.index({ theme: 1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ submittedAt: 1 });
submissionSchema.index({ averageScore: -1 });
submissionSchema.index({ isPublic: 1 });

// Virtual for like count
submissionSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for feedback count
submissionSchema.virtual('feedbackCount').get(function() {
  return this.feedback.length;
});

// Method to submit final submission
submissionSchema.methods.submitFinal = async function(deadline) {
  this.status = 'submitted';
  this.submittedAt = new Date();
  this.finalizedAt = new Date();
  
  if (deadline && this.submittedAt > deadline) {
    this.isLate = true;
  }
  
  await this.save();
  
  // Update team's submission reference
  const Team = mongoose.model('Team');
  await Team.findByIdAndUpdate(this.team, { 
    submission: this._id,
    submissionDate: this.submittedAt
  });
  
  return this;
};

// Method to calculate average score
submissionSchema.methods.calculateAverageScore = function() {
  if (this.feedback.length === 0) return 0;
  
  const totals = {
    innovation: 0,
    technical: 0,
    design: 0,
    presentation: 0,
    impact: 0
  };
  
  this.feedback.forEach(fb => {
    Object.keys(totals).forEach(criteria => {
      totals[criteria] += fb.score[criteria] || 0;
    });
  });
  
  const judgeCount = this.feedback.length;
  const criteriaAverage = Object.values(totals).reduce((sum, total) => sum + total, 0) / (judgeCount * 5);
  
  this.averageScore = Math.round(criteriaAverage * 100) / 100;
  return this.averageScore;
};

// Method to add feedback
submissionSchema.methods.addFeedback = async function(judgeId, scores, comment) {
  // Check if judge has already provided feedback
  const existingFeedbackIndex = this.feedback.findIndex(
    fb => fb.judge.toString() === judgeId.toString()
  );
  
  const feedbackData = {
    judge: judgeId,
    score: scores,
    comment: comment
  };
  
  if (existingFeedbackIndex >= 0) {
    // Update existing feedback
    this.feedback[existingFeedbackIndex] = feedbackData;
  } else {
    // Add new feedback
    this.feedback.push(feedbackData);
  }
  
  // Recalculate average score
  this.calculateAverageScore();
  await this.save();
  
  return this;
};

// Method to add view
submissionSchema.methods.addView = async function() {
  this.totalViews += 1;
  await this.save();
  return this;
};

// Method to toggle like
submissionSchema.methods.toggleLike = async function(userId) {
  const likeIndex = this.likes.indexOf(userId);
  
  if (likeIndex >= 0) {
    this.likes.splice(likeIndex, 1);
  } else {
    this.likes.push(userId);
  }
  
  await this.save();
  return this;
};

// Static method to get top submissions
submissionSchema.statics.getTopSubmissions = function(limit = 10, theme = null) {
  const query = { 
    status: { $in: ['submitted', 'judged'] },
    isPublic: true 
  };
  
  if (theme) {
    query.theme = theme;
  }
  
  return this.find(query)
    .populate('team', 'name leader members theme')
    .populate('team.leader', 'firstName lastName university')
    .populate('team.members', 'firstName lastName university')
    .sort({ averageScore: -1, submittedAt: 1 })
    .limit(limit);
};

// Static method to get submissions by theme
submissionSchema.statics.getByTheme = function(theme) {
  return this.find({ 
    theme, 
    status: { $in: ['submitted', 'judged'] },
    isPublic: true 
  })
    .populate('team', 'name leader members')
    .sort({ averageScore: -1 });
};

// Pre-save middleware to update status
submissionSchema.pre('save', function(next) {
  if (this.isModified('submittedAt') && this.submittedAt && this.status === 'draft') {
    this.status = 'submitted';
  }
  
  if (this.feedback.length > 0 && this.status === 'submitted') {
    this.status = 'under-review';
  }
  
  next();
});

// Ensure virtual fields are included in JSON output
submissionSchema.set('toJSON', { virtuals: true });
submissionSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Submission', submissionSchema);