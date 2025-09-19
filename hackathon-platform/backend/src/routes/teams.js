const express = require('express');
const { body, validationResult } = require('express-validator');
const Team = require('../models/Team');
const User = require('../models/User');
const { authenticate, authorize, requireVerification, requireTeamLeader, requireTeamMember } = require('../middleware/auth');

const router = express.Router();

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Validation middleware
const createTeamValidation = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Team name must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('theme')
    .isIn(['web-development', 'mobile-apps', 'ai-ml', 'blockchain', 'iot', 'cybersecurity', 'fintech', 'healthtech', 'edtech', 'open-innovation'])
    .withMessage('Invalid theme selected'),
  body('maxMembers')
    .optional()
    .isInt({ min: 2, max: 6 })
    .withMessage('Max members must be between 2 and 6'),
  body('projectIdea')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Project idea cannot exceed 1000 characters'),
  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array'),
  body('lookingFor')
    .optional()
    .isArray()
    .withMessage('Looking for must be an array')
];

// @route   GET /api/teams
// @desc    Get all teams with filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { theme, page = 1, limit = 12, search, availableOnly, sortBy = 'latest' } = req.query;
    
    const query = { isActive: true };
    
    // Filter by theme
    if (theme && theme !== 'all') {
      query.theme = theme;
    }
    
    // Filter by availability
    if (availableOnly === 'true') {
      // This will be handled in aggregation
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { projectIdea: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } },
        { lookingFor: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Sorting options
    let sortOption = {};
    switch (sortBy) {
      case 'name':
        sortOption = { name: 1 };
        break;
      case 'score':
        sortOption = { 'score.total': -1 };
        break;
      case 'members':
        sortOption = { memberCount: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Use aggregation to calculate member count and filter by availability
    const pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'users',
          localField: 'leader',
          foreignField: '_id',
          as: 'leaderInfo'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'members',
          foreignField: '_id',
          as: 'memberInfo'
        }
      },
      {
        $addFields: {
          memberCount: { $add: [{ $size: '$memberInfo' }, 1] }, // +1 for leader
          availableSpots: { $subtract: ['$maxMembers', { $add: [{ $size: '$memberInfo' }, 1] }] },
          isFull: { $gte: [{ $add: [{ $size: '$memberInfo' }, 1] }, '$maxMembers'] }
        }
      }
    ];
    
    // Filter by availability if requested
    if (availableOnly === 'true') {
      pipeline.push({
        $match: { isFull: false }
      });
    }
    
    // Add sorting and pagination
    pipeline.push({ $sort: sortOption });
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: parseInt(limit) });
    
    // Project fields
    pipeline.push({
      $project: {
        name: 1,
        description: 1,
        theme: 1,
        skills: 1,
        lookingFor: 1,
        projectIdea: 1,
        maxMembers: 1,
        memberCount: 1,
        availableSpots: 1,
        isFull: 1,
        registrationDate: 1,
        'score.total': 1,
        rank: 1,
        'leaderInfo.firstName': 1,
        'leaderInfo.lastName': 1,
        'leaderInfo.university': 1,
        'memberInfo.firstName': 1,
        'memberInfo.lastName': 1,
        'memberInfo.university': 1
      }
    });
    
    const teams = await Team.aggregate(pipeline);
    
    // Get total count for pagination
    const totalQuery = [...pipeline.slice(0, -3)]; // Remove sort, skip, limit, project
    totalQuery.push({ $count: 'total' });
    const totalResult = await Team.aggregate(totalQuery);
    const total = totalResult[0]?.total || 0;
    
    res.json({
      success: true,
      data: {
        teams,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch teams'
    });
  }
});

// @route   GET /api/teams/:id
// @desc    Get team by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('leader', 'firstName lastName email university skills github portfolio profileImage')
      .populate('members', 'firstName lastName email university skills github portfolio profileImage')
      .populate('submission', 'projectTitle description averageScore status submittedAt');
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    res.json({
      success: true,
      data: { team }
    });
    
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team'
    });
  }
});

// @route   POST /api/teams
// @desc    Create a new team
// @access  Private (Authenticated users only)
router.post('/', authenticate, requireVerification, createTeamValidation, handleValidationErrors, async (req, res) => {
  try {
    const { name, description, theme, maxMembers, projectIdea, skills, lookingFor } = req.body;
    
    // Check if user is already in a team
    const user = await User.findById(req.user._id);
    if (user.team) {
      return res.status(400).json({
        success: false,
        message: 'You are already part of a team. Leave your current team before creating a new one.'
      });
    }
    
    // Check if team name is already taken
    const existingTeam = await Team.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') }, isActive: true });
    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: 'Team name is already taken'
      });
    }
    
    // Create team
    const team = new Team({
      name,
      description,
      theme,
      maxMembers: maxMembers || 4,
      projectIdea,
      skills: skills || [],
      lookingFor: lookingFor || [],
      leader: req.user._id
    });
    
    await team.save();
    
    // Update user's team reference
    await User.findByIdAndUpdate(req.user._id, { team: team._id });
    
    // Populate team data for response
    await team.populate('leader', 'firstName lastName email university skills');
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.emit('team-created', {
        team: {
          id: team._id,
          name: team.name,
          theme: team.theme,
          memberCount: team.memberCount,
          availableSpots: team.availableSpots
        }
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: { team }
    });
    
  } catch (error) {
    console.error('Create team error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Team name is already taken'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create team'
    });
  }
});

// @route   PUT /api/teams/:id
// @desc    Update team details
// @access  Private (Team leader only)
router.put('/:id', authenticate, requireVerification, requireTeamLeader, createTeamValidation, handleValidationErrors, async (req, res) => {
  try {
    const { name, description, projectIdea, skills, lookingFor, maxMembers } = req.body;
    
    const team = req.team; // Set by requireTeamLeader middleware
    
    // Check if name is being changed and if new name is available
    if (name !== team.name) {
      const existingTeam = await Team.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') }, 
        isActive: true,
        _id: { $ne: team._id }
      });
      
      if (existingTeam) {
        return res.status(400).json({
          success: false,
          message: 'Team name is already taken'
        });
      }
    }
    
    // Validate max members against current member count
    if (maxMembers && maxMembers < team.memberCount) {
      return res.status(400).json({
        success: false,
        message: `Cannot set max members below current member count (${team.memberCount})`
      });
    }
    
    // Update team
    const updatedFields = {
      name,
      description,
      projectIdea,
      skills: skills || [],
      lookingFor: lookingFor || []
    };
    
    if (maxMembers) {
      updatedFields.maxMembers = maxMembers;
    }
    
    const updatedTeam = await Team.findByIdAndUpdate(
      team._id,
      updatedFields,
      { new: true, runValidators: true }
    ).populate('leader', 'firstName lastName email university')
     .populate('members', 'firstName lastName email university');
    
    // Emit real-time update to team members
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${team._id}`).emit('team-updated', {
        team: updatedTeam
      });
    }
    
    res.json({
      success: true,
      message: 'Team updated successfully',
      data: { team: updatedTeam }
    });
    
  } catch (error) {
    console.error('Update team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update team'
    });
  }
});

// @route   POST /api/teams/join
// @desc    Join a team using team code
// @access  Private (Authenticated users only)
router.post('/join', authenticate, requireVerification, [
  body('teamCode')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Team code is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { teamCode } = req.body;
    
    // Check if user is already in a team
    const user = await User.findById(req.user._id);
    if (user.team) {
      return res.status(400).json({
        success: false,
        message: 'You are already part of a team. Leave your current team before joining another one.'
      });
    }
    
    // Find team by code
    const team = await Team.findByCode(teamCode)
      .populate('leader', 'firstName lastName email university')
      .populate('members', 'firstName lastName email university');
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Invalid team code or team not found'
      });
    }
    
    // Check if team is full
    if (team.isFull) {
      return res.status(400).json({
        success: false,
        message: 'Team is already full'
      });
    }
    
    // Add user to team
    await team.addMember(req.user._id);
    
    // Refresh team data
    await team.populate('members', 'firstName lastName email university');
    
    // Emit real-time update to team members
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${team._id}`).emit('team-member-joined', {
        member: {
          id: req.user._id,
          firstName: req.user.firstName,
          lastName: req.user.lastName,
          email: req.user.email,
          university: req.user.university
        },
        team: {
          id: team._id,
          name: team.name,
          memberCount: team.memberCount,
          availableSpots: team.availableSpots
        }
      });
    }
    
    res.json({
      success: true,
      message: 'Successfully joined the team',
      data: { team }
    });
    
  } catch (error) {
    console.error('Join team error:', error);
    
    if (error.message === 'Team is already full' || error.message === 'User is already in this team') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to join team'
    });
  }
});

// @route   POST /api/teams/:id/leave
// @desc    Leave a team
// @access  Private (Team members only)
router.post('/:id/leave', authenticate, requireVerification, async (req, res) => {
  try {
    const teamId = req.params.id;
    const userId = req.user._id;
    
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    // Check if user is a member of this team
    if (!team.hasMember(userId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this team'
      });
    }
    
    // Team leaders cannot leave, they must transfer leadership or disband team
    if (team.leader.equals(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Team leaders cannot leave the team. Transfer leadership or disband the team.'
      });
    }
    
    // Remove user from team
    await team.removeMember(userId);
    
    // Emit real-time update to remaining team members
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${team._id}`).emit('team-member-left', {
        memberId: userId,
        memberName: `${req.user.firstName} ${req.user.lastName}`,
        team: {
          id: team._id,
          name: team.name,
          memberCount: team.memberCount - 1,
          availableSpots: team.availableSpots + 1
        }
      });
    }
    
    res.json({
      success: true,
      message: 'Successfully left the team'
    });
    
  } catch (error) {
    console.error('Leave team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to leave team'
    });
  }
});

// @route   POST /api/teams/:id/invite
// @desc    Invite user to team via email
// @access  Private (Team leader only)
router.post('/:id/invite', authenticate, requireVerification, requireTeamLeader, [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { email } = req.body;
    const team = req.team;
    
    // Check if team is full
    if (team.isFull) {
      return res.status(400).json({
        success: false,
        message: 'Team is already full'
      });
    }
    
    // Find user by email
    const invitee = await User.findByEmail(email);
    if (!invitee) {
      return res.status(404).json({
        success: false,
        message: 'User with this email not found'
      });
    }
    
    // Check if user is already in a team
    if (invitee.team) {
      return res.status(400).json({
        success: false,
        message: 'User is already part of a team'
      });
    }
    
    // Check if user is already a member
    if (team.hasMember(invitee._id)) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of this team'
      });
    }
    
    // Send invitation email
    const { sendEmail } = require('../utils/email');
    try {
      await sendEmail({
        to: email,
        subject: `Team Invitation - ${team.name}`,
        template: 'team-invitation',
        context: {
          inviteeName: invitee.firstName,
          teamName: team.name,
          leaderName: `${req.user.firstName} ${req.user.lastName}`,
          joinLink: team.inviteLink,
          teamCode: team.teamCode
        }
      });
    } catch (emailError) {
      console.error('Invitation email failed:', emailError);
      // Don't fail the request if email fails
    }
    
    res.json({
      success: true,
      message: 'Invitation sent successfully',
      data: {
        inviteLink: team.inviteLink,
        teamCode: team.teamCode
      }
    });
    
  } catch (error) {
    console.error('Team invitation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send invitation'
    });
  }
});

// @route   DELETE /api/teams/:id/members/:userId
// @desc    Remove member from team
// @access  Private (Team leader only)
router.delete('/:id/members/:userId', authenticate, requireVerification, requireTeamLeader, async (req, res) => {
  try {
    const { userId } = req.params;
    const team = req.team;
    
    // Cannot remove team leader
    if (team.leader.equals(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove team leader'
      });
    }
    
    // Check if user is a member
    if (!team.members.includes(userId)) {
      return res.status(404).json({
        success: false,
        message: 'User is not a member of this team'
      });
    }
    
    // Get member info for notification
    const member = await User.findById(userId);
    
    // Remove member
    await team.removeMember(userId);
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      // Notify the removed member
      io.to(`user-${userId}`).emit('removed-from-team', {
        teamName: team.name,
        removedBy: `${req.user.firstName} ${req.user.lastName}`
      });
      
      // Notify remaining team members
      io.to(`team-${team._id}`).emit('team-member-removed', {
        memberId: userId,
        memberName: `${member.firstName} ${member.lastName}`,
        removedBy: `${req.user.firstName} ${req.user.lastName}`,
        team: {
          id: team._id,
          name: team.name,
          memberCount: team.memberCount - 1,
          availableSpots: team.availableSpots + 1
        }
      });
    }
    
    res.json({
      success: true,
      message: 'Member removed successfully'
    });
    
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove member'
    });
  }
});

// @route   DELETE /api/teams/:id
// @desc    Disband team
// @access  Private (Team leader only)
router.delete('/:id', authenticate, requireVerification, requireTeamLeader, async (req, res) => {
  try {
    const team = req.team;
    
    // Check if team has a submission
    if (team.submission) {
      return res.status(400).json({
        success: false,
        message: 'Cannot disband team with existing submission. Contact admin for assistance.'
      });
    }
    
    // Get all member IDs for notifications
    const allMemberIds = [...team.members, team.leader];
    
    // Mark team as inactive instead of deleting to preserve data
    team.isActive = false;
    await team.save();
    
    // Remove team reference from all users
    await User.updateMany(
      { _id: { $in: allMemberIds } },
      { $unset: { team: 1 } }
    );
    
    // Emit real-time update to all members
    const io = req.app.get('socketio');
    if (io) {
      allMemberIds.forEach(memberId => {
        io.to(`user-${memberId}`).emit('team-disbanded', {
          teamName: team.name,
          disbandedBy: `${req.user.firstName} ${req.user.lastName}`
        });
      });
      
      // Notify general audience about team disbanding
      io.emit('team-disbanded-public', {
        teamId: team._id,
        teamName: team.name
      });
    }
    
    res.json({
      success: true,
      message: 'Team disbanded successfully'
    });
    
  } catch (error) {
    console.error('Disband team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to disband team'
    });
  }
});

// @route   GET /api/teams/:id/submission
// @desc    Get team's submission
// @access  Private (Team members only)
router.get('/:id/submission', authenticate, requireVerification, requireTeamMember, async (req, res) => {
  try {
    const team = req.team;
    
    if (!team.submission) {
      return res.status(404).json({
        success: false,
        message: 'No submission found for this team'
      });
    }
    
    const submission = await team.populate('submission');
    
    res.json({
      success: true,
      data: { submission: submission.submission }
    });
    
  } catch (error) {
    console.error('Get team submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team submission'
    });
  }
});

module.exports = router;