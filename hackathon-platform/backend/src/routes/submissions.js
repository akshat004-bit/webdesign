const express = require('express');
const { body, validationResult } = require('express-validator');
const axios = require('axios');
const Submission = require('../models/Submission');
const Team = require('../models/Team');
const User = require('../models/User');
const { authenticate, authorize, requireVerification, requireTeamMember } = require('../middleware/auth');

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
const createSubmissionValidation = [
  body('projectTitle')
    .trim()
    .isLength({ min: 5, max: 150 })
    .withMessage('Project title must be between 5 and 150 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  body('problemStatement')
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('Problem statement must be between 20 and 1000 characters'),
  body('solution')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Solution must be between 20 and 2000 characters'),
  body('techStack')
    .isArray({ min: 1 })
    .withMessage('At least one technology must be specified'),
  body('theme')
    .isIn(['web-development', 'mobile-apps', 'ai-ml', 'blockchain', 'iot', 'cybersecurity', 'fintech', 'healthtech', 'edtech', 'open-innovation'])
    .withMessage('Invalid theme selected'),
  body('githubRepo')
    .optional()
    .isURL()
    .matches(/^https?:\/\/github\.com\/.+/)
    .withMessage('Must be a valid GitHub repository URL'),
  body('liveDemo')
    .optional()
    .isURL()
    .withMessage('Must be a valid URL'),
  body('videoDemo')
    .optional()
    .isURL()
    .withMessage('Must be a valid URL'),
  body('presentationSlides')
    .optional()
    .isURL()
    .withMessage('Must be a valid URL')
];

const codeSubmissionValidation = [
  body('language')
    .isIn(['javascript', 'python', 'java', 'cpp', 'c', 'go', 'rust', 'typescript', 'php', 'ruby', 'swift', 'kotlin'])
    .withMessage('Invalid programming language'),
  body('code')
    .trim()
    .isLength({ min: 1, max: 50000 })
    .withMessage('Code must be between 1 and 50,000 characters'),
  body('fileName')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('File name is required and must be less than 100 characters')
];

// Judge0 Language IDs mapping
const JUDGE0_LANGUAGE_MAP = {
  'javascript': 63,  // Node.js
  'python': 71,      // Python 3
  'java': 62,        // Java
  'cpp': 54,         // C++17
  'c': 50,           // C
  'go': 60,          // Go
  'rust': 73,        // Rust
  'typescript': 74,  // TypeScript
  'php': 68,         // PHP
  'ruby': 72,        // Ruby
  'swift': 83,       // Swift
  'kotlin': 78       // Kotlin
};

// Judge0 API helper
const executeCode = async (language, code, input = '') => {
  try {
    const languageId = JUDGE0_LANGUAGE_MAP[language];
    if (!languageId) {
      throw new Error('Unsupported programming language');
    }

    // Create submission to Judge0
    const submissionResponse = await axios.post(
      `${process.env.JUDGE0_HOST}/submissions`,
      {
        language_id: languageId,
        source_code: Buffer.from(code).toString('base64'),
        stdin: Buffer.from(input).toString('base64')
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
          'X-RapidAPI-Key': process.env.JUDGE0_API_KEY
        }
      }
    );

    const token = submissionResponse.data.token;

    // Wait for execution to complete
    let result;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      
      const resultResponse = await axios.get(
        `${process.env.JUDGE0_HOST}/submissions/${token}`,
        {
          headers: {
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
            'X-RapidAPI-Key': process.env.JUDGE0_API_KEY
          }
        }
      );
      
      result = resultResponse.data;
      attempts++;
    } while (result.status.id <= 2 && attempts < maxAttempts);

    return {
      status: result.status.description,
      output: result.stdout ? Buffer.from(result.stdout, 'base64').toString() : '',
      error: result.stderr ? Buffer.from(result.stderr, 'base64').toString() : (result.compile_output ? Buffer.from(result.compile_output, 'base64').toString() : ''),
      executionTime: result.time,
      memoryUsed: result.memory,
      statusId: result.status.id
    };
  } catch (error) {
    console.error('Judge0 execution error:', error);
    throw new Error(error.response?.data?.message || 'Code execution failed');
  }
};

// @route   GET /api/submissions
// @desc    Get all submissions with filtering
// @access  Public (for public submissions)
router.get('/', async (req, res) => {
  try {
    const { 
      theme, 
      page = 1, 
      limit = 12, 
      search, 
      sortBy = 'latest',
      status = 'submitted,judged',
      publicOnly = 'true'
    } = req.query;
    
    const query = {};
    
    // Filter by status
    if (status) {
      query.status = { $in: status.split(',') };
    }
    
    // Filter by public visibility
    if (publicOnly === 'true') {
      query.isPublic = true;
    }
    
    // Filter by theme
    if (theme && theme !== 'all') {
      query.theme = theme;
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { projectTitle: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { problemStatement: { $regex: search, $options: 'i' } },
        { solution: { $regex: search, $options: 'i' } },
        { techStack: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Sorting options
    let sortOption = {};
    switch (sortBy) {
      case 'title':
        sortOption = { projectTitle: 1 };
        break;
      case 'score':
        sortOption = { averageScore: -1, submittedAt: 1 };
        break;
      case 'views':
        sortOption = { totalViews: -1 };
        break;
      case 'likes':
        sortOption = { likeCount: -1 };
        break;
      default:
        sortOption = { submittedAt: -1 };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const submissions = await Submission.find(query)
      .populate('team', 'name leader members theme')
      .populate('team.leader', 'firstName lastName university')
      .populate('team.members', 'firstName lastName university')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-codeSubmissions -feedback'); // Exclude sensitive data for public view
    
    const total = await Submission.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        submissions,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions'
    });
  }
});

// @route   GET /api/submissions/top
// @desc    Get top submissions
// @access  Public
router.get('/top', async (req, res) => {
  try {
    const { limit = 10, theme = null } = req.query;
    
    const submissions = await Submission.getTopSubmissions(parseInt(limit), theme);
    
    res.json({
      success: true,
      data: { submissions }
    });
    
  } catch (error) {
    console.error('Get top submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch top submissions'
    });
  }
});

// @route   GET /api/submissions/:id
// @desc    Get submission by ID
// @access  Public (for public submissions) / Private (for own team's submissions)
router.get('/:id', async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('team', 'name leader members theme teamCode')
      .populate('team.leader', 'firstName lastName university profileImage')
      .populate('team.members', 'firstName lastName university profileImage')
      .populate('feedback.judge', 'firstName lastName');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if user has access to view this submission
    let hasAccess = submission.isPublic;
    
    if (req.user) {
      // Team members and judges/admins can always view
      if (submission.team.leader.equals(req.user._id) || 
          submission.team.members.some(member => member.equals(req.user._id)) ||
          ['judge', 'admin'].includes(req.user.role)) {
        hasAccess = true;
      }
    }
    
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this submission'
      });
    }
    
    // Increment view count
    await submission.addView();
    
    // Remove sensitive information for public view
    if (!req.user || (!submission.team.leader.equals(req.user._id) && 
        !submission.team.members.some(member => member.equals(req.user._id)) &&
        !['judge', 'admin'].includes(req.user.role))) {
      submission.codeSubmissions = [];
      submission.feedback = [];
    }
    
    res.json({
      success: true,
      data: { submission }
    });
    
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submission'
    });
  }
});

// @route   POST /api/submissions
// @desc    Create a new submission
// @access  Private (Team members only)
router.post('/', authenticate, requireVerification, createSubmissionValidation, handleValidationErrors, async (req, res) => {
  try {
    const {
      projectTitle,
      description,
      problemStatement,
      solution,
      techStack,
      theme,
      githubRepo,
      liveDemo,
      videoDemo,
      presentationSlides,
      documentation,
      challenges,
      achievements,
      futureEnhancements
    } = req.body;
    
    // Check if user has a team
    const user = await User.findById(req.user._id).populate('team');
    if (!user.team) {
      return res.status(400).json({
        success: false,
        message: 'You must be part of a team to create a submission'
      });
    }
    
    // Check if team already has a submission
    if (user.team.submission) {
      return res.status(400).json({
        success: false,
        message: 'Your team already has a submission. You can update it instead.'
      });
    }
    
    // Verify theme matches team's theme
    if (theme !== user.team.theme) {
      return res.status(400).json({
        success: false,
        message: 'Submission theme must match your team\'s theme'
      });
    }
    
    // Create submission
    const submission = new Submission({
      team: user.team._id,
      projectTitle,
      description,
      problemStatement,
      solution,
      techStack,
      theme,
      githubRepo,
      liveDemo,
      videoDemo,
      presentationSlides,
      documentation,
      challenges,
      achievements,
      futureEnhancements
    });
    
    await submission.save();
    
    // Update team's submission reference
    await Team.findByIdAndUpdate(user.team._id, { submission: submission._id });
    
    // Populate submission data
    await submission.populate('team', 'name leader members theme');
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${user.team._id}`).emit('submission-created', {
        submission: {
          id: submission._id,
          projectTitle: submission.projectTitle,
          status: submission.status
        }
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Submission created successfully',
      data: { submission }
    });
    
  } catch (error) {
    console.error('Create submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create submission'
    });
  }
});

// @route   PUT /api/submissions/:id
// @desc    Update submission
// @access  Private (Team members only)
router.put('/:id', authenticate, requireVerification, createSubmissionValidation, handleValidationErrors, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('team');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if user is a team member
    if (!submission.team.leader.equals(req.user._id) && 
        !submission.team.members.some(member => member.equals(req.user._id))) {
      return res.status(403).json({
        success: false,
        message: 'Only team members can update this submission'
      });
    }
    
    // Cannot update if already submitted
    if (submission.status === 'submitted' || submission.status === 'judged') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update a submitted submission'
      });
    }
    
    const updateData = { ...req.body };
    delete updateData.team; // Don't allow changing team
    delete updateData.theme; // Don't allow changing theme after creation
    delete updateData.status; // Don't allow direct status change
    
    const updatedSubmission = await Submission.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('team', 'name leader members theme');
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${submission.team._id}`).emit('submission-updated', {
        submission: updatedSubmission
      });
    }
    
    res.json({
      success: true,
      message: 'Submission updated successfully',
      data: { submission: updatedSubmission }
    });
    
  } catch (error) {
    console.error('Update submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update submission'
    });
  }
});

// @route   POST /api/submissions/:id/submit
// @desc    Submit final submission
// @access  Private (Team members only)
router.post('/:id/submit', authenticate, requireVerification, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('team');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if user is a team member
    if (!submission.team.leader.equals(req.user._id) && 
        !submission.team.members.some(member => member.equals(req.user._id))) {
      return res.status(403).json({
        success: false,
        message: 'Only team members can submit this submission'
      });
    }
    
    // Check if already submitted
    if (submission.status === 'submitted' || submission.status === 'judged') {
      return res.status(400).json({
        success: false,
        message: 'Submission has already been submitted'
      });
    }
    
    // Submit the submission (you might want to add a deadline parameter)
    const deadline = new Date('2024-12-31T23:59:59Z'); // Example deadline
    await submission.submitFinal(deadline);
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${submission.team._id}`).emit('submission-submitted', {
        submission: {
          id: submission._id,
          projectTitle: submission.projectTitle,
          status: submission.status,
          submittedAt: submission.submittedAt
        }
      });
      
      // Notify judges
      io.to('judges').emit('new-submission', {
        submission: {
          id: submission._id,
          projectTitle: submission.projectTitle,
          teamName: submission.team.name,
          theme: submission.theme,
          submittedAt: submission.submittedAt
        }
      });
    }
    
    res.json({
      success: true,
      message: 'Submission submitted successfully',
      data: { submission }
    });
    
  } catch (error) {
    console.error('Submit submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit submission'
    });
  }
});

// @route   POST /api/submissions/:id/code
// @desc    Add code to submission
// @access  Private (Team members only)
router.post('/:id/code', authenticate, requireVerification, codeSubmissionValidation, handleValidationErrors, async (req, res) => {
  try {
    const { language, code, fileName } = req.body;
    
    const submission = await Submission.findById(req.params.id).populate('team');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if user is a team member
    if (!submission.team.leader.equals(req.user._id) && 
        !submission.team.members.some(member => member.equals(req.user._id))) {
      return res.status(403).json({
        success: false,
        message: 'Only team members can add code to this submission'
      });
    }
    
    // Cannot add code if already submitted
    if (submission.status === 'submitted' || submission.status === 'judged') {
      return res.status(400).json({
        success: false,
        message: 'Cannot add code to a submitted submission'
      });
    }
    
    // Execute code using Judge0 API
    let executionResult = null;
    try {
      executionResult = await executeCode(language, code);
    } catch (execError) {
      console.error('Code execution error:', execError);
      executionResult = {
        status: 'Runtime Error',
        output: '',
        error: execError.message,
        executionTime: null,
        memoryUsed: null
      };
    }
    
    // Add code submission
    const codeSubmission = {
      language,
      code,
      fileName,
      executionResult
    };
    
    submission.codeSubmissions.push(codeSubmission);
    await submission.save();
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${submission.team._id}`).emit('code-submitted', {
        codeSubmission: {
          language,
          fileName,
          status: executionResult.status,
          output: executionResult.output,
          error: executionResult.error
        }
      });
    }
    
    res.json({
      success: true,
      message: 'Code submitted and executed successfully',
      data: { 
        codeSubmission,
        executionResult 
      }
    });
    
  } catch (error) {
    console.error('Add code submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit code'
    });
  }
});

// @route   POST /api/submissions/execute
// @desc    Execute code without saving (for testing)
// @access  Private
router.post('/execute', authenticate, requireVerification, [
  body('language')
    .isIn(['javascript', 'python', 'java', 'cpp', 'c', 'go', 'rust', 'typescript', 'php', 'ruby', 'swift', 'kotlin'])
    .withMessage('Invalid programming language'),
  body('code')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Code must be between 1 and 10,000 characters'),
  body('input')
    .optional()
    .isString()
    .withMessage('Input must be a string')
], handleValidationErrors, async (req, res) => {
  try {
    const { language, code, input = '' } = req.body;
    
    const result = await executeCode(language, code, input);
    
    res.json({
      success: true,
      data: { result }
    });
    
  } catch (error) {
    console.error('Code execution error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/submissions/:id/like
// @desc    Toggle like on submission
// @access  Private
router.post('/:id/like', authenticate, requireVerification, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if submission is public or user has access
    if (!submission.isPublic && 
        !submission.team.leader.equals(req.user._id) && 
        !submission.team.members.some(member => member.equals(req.user._id))) {
      return res.status(403).json({
        success: false,
        message: 'Cannot like a private submission'
      });
    }
    
    await submission.toggleLike(req.user._id);
    
    res.json({
      success: true,
      message: 'Like toggled successfully',
      data: {
        likeCount: submission.likeCount,
        isLiked: submission.likes.includes(req.user._id)
      }
    });
    
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle like'
    });
  }
});

// @route   DELETE /api/submissions/:id
// @desc    Delete submission
// @access  Private (Team members only, if not submitted)
router.delete('/:id', authenticate, requireVerification, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('team');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Check if user is team leader
    if (!submission.team.leader.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only team leader can delete the submission'
      });
    }
    
    // Cannot delete if submitted or judged
    if (submission.status === 'submitted' || submission.status === 'judged') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a submitted submission'
      });
    }
    
    // Remove submission reference from team
    await Team.findByIdAndUpdate(submission.team._id, { $unset: { submission: 1 } });
    
    // Delete submission
    await Submission.findByIdAndDelete(req.params.id);
    
    // Emit real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.to(`team-${submission.team._id}`).emit('submission-deleted', {
        submissionId: submission._id
      });
    }
    
    res.json({
      success: true,
      message: 'Submission deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete submission'
    });
  }
});

module.exports = router;