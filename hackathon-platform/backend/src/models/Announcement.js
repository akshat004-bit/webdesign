const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Announcement title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Announcement content is required'],
    trim: true,
    maxlength: [2000, 'Content cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['general', 'urgent', 'deadline', 'workshop', 'judging', 'results', 'technical'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Announcement must have an author']
  },
  targetAudience: {
    type: String,
    enum: ['all', 'participants', 'judges', 'team-leads', 'specific-teams'],
    default: 'all'
  },
  targetTeams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  scheduledFor: {
    type: Date,
    default: null
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: null
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [{
    fileName: String,
    filePath: String,
    fileSize: Number,
    mimeType: String
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  relatedEvent: {
    eventType: {
      type: String,
      enum: ['workshop', 'deadline', 'judging-session', 'presentation', 'networking', 'ceremony']
    },
    eventDate: Date,
    eventLocation: String
  },
  statistics: {
    totalViews: {
      type: Number,
      default: 0
    },
    totalReads: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Indexes for better performance
announcementSchema.index({ type: 1, isActive: 1 });
announcementSchema.index({ priority: 1, publishedAt: -1 });
announcementSchema.index({ targetAudience: 1 });
announcementSchema.index({ isPinned: 1, publishedAt: -1 });
announcementSchema.index({ scheduledFor: 1 });
announcementSchema.index({ expiresAt: 1 });
announcementSchema.index({ tags: 1 });

// Virtual for read count
announcementSchema.virtual('readCount').get(function() {
  return this.readBy.length;
});

// Virtual for read percentage
announcementSchema.virtual('readPercentage').get(function() {
  if (this.statistics.totalViews === 0) return 0;
  return Math.round((this.statistics.totalReads / this.statistics.totalViews) * 100);
});

// Virtual to check if announcement is expired
announcementSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < new Date();
});

// Virtual to check if announcement should be published
announcementSchema.virtual('shouldPublish').get(function() {
  const now = new Date();
  return !this.scheduledFor || this.scheduledFor <= now;
});

// Method to mark as read by user
announcementSchema.methods.markAsRead = async function(userId) {
  // Check if user already read this announcement
  const alreadyRead = this.readBy.some(read => read.user.toString() === userId.toString());
  
  if (!alreadyRead) {
    this.readBy.push({ user: userId });
    this.statistics.totalReads += 1;
    await this.save();
  }
  
  return this;
};

// Method to add view
announcementSchema.methods.addView = async function() {
  this.statistics.totalViews += 1;
  await this.save();
  return this;
};

// Method to check if user has read announcement
announcementSchema.methods.isReadByUser = function(userId) {
  return this.readBy.some(read => read.user.toString() === userId.toString());
};

// Static method to get active announcements for user
announcementSchema.statics.getActiveForUser = function(userId, userRole, teamId = null) {
  const now = new Date();
  const query = {
    isActive: true,
    publishedAt: { $lte: now },
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: now } }
    ],
    $and: [
      {
        $or: [
          { scheduledFor: null },
          { scheduledFor: { $lte: now } }
        ]
      }
    ]
  };

  // Filter by target audience
  const audienceQuery = {
    $or: [
      { targetAudience: 'all' },
    ]
  };

  if (userRole === 'participant' || userRole === 'team_lead') {
    audienceQuery.$or.push({ targetAudience: 'participants' });
  }
  
  if (userRole === 'judge') {
    audienceQuery.$or.push({ targetAudience: 'judges' });
  }
  
  if (userRole === 'team_lead') {
    audienceQuery.$or.push({ targetAudience: 'team-leads' });
  }

  if (teamId) {
    audienceQuery.$or.push({ 
      targetAudience: 'specific-teams',
      targetTeams: teamId 
    });
  }

  query.$and.push(audienceQuery);

  return this.find(query)
    .populate('author', 'firstName lastName role')
    .sort({ isPinned: -1, priority: -1, publishedAt: -1 });
};

// Static method to get announcements by type
announcementSchema.statics.getByType = function(type, limit = 10) {
  const now = new Date();
  return this.find({
    type,
    isActive: true,
    publishedAt: { $lte: now },
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: now } }
    ]
  })
    .populate('author', 'firstName lastName')
    .sort({ publishedAt: -1 })
    .limit(limit);
};

// Static method to get urgent announcements
announcementSchema.statics.getUrgent = function() {
  const now = new Date();
  return this.find({
    priority: { $in: ['high', 'critical'] },
    isActive: true,
    publishedAt: { $lte: now },
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: now } }
    ]
  })
    .populate('author', 'firstName lastName')
    .sort({ priority: -1, publishedAt: -1 });
};

// Static method to get scheduled announcements ready to publish
announcementSchema.statics.getReadyToPublish = function() {
  const now = new Date();
  return this.find({
    scheduledFor: { $lte: now },
    isActive: true,
    publishedAt: { $gt: now } // Not yet published
  });
};

// Pre-save middleware to set published date for scheduled announcements
announcementSchema.pre('save', function(next) {
  const now = new Date();
  
  // If scheduled time has passed and not yet published, update publish date
  if (this.scheduledFor && this.scheduledFor <= now && this.publishedAt > now) {
    this.publishedAt = now;
  }
  
  // If no scheduled time is set, publish immediately
  if (!this.scheduledFor && this.isNew) {
    this.publishedAt = now;
  }
  
  next();
});

// Ensure virtual fields are included in JSON output
announcementSchema.set('toJSON', { virtuals: true });
announcementSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Announcement', announcementSchema);