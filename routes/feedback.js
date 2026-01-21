const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const auth = require('../middleware/auth');

// @route   GET api/feedback
// @desc    Get all feedback (admin only - simplified for demo)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const feedbacks = await Feedback.find().populate('userId', 'name email').sort({ date: -1 });
    res.json(feedbacks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/feedback
// @desc    Submit feedback
// @access  Private
router.post('/', auth, async (req, res) => {
  const { message } = req.body;

  try {
    const newFeedback = new Feedback({
      userId: req.user.id,
      message
    });

    const feedback = await newFeedback.save();
    res.json(feedback);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/feedback/my
// @desc    Get user's own feedback
// @access  Private
router.get('/my', auth, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ userId: req.user.id }).sort({ date: -1 });
    res.json(feedbacks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
