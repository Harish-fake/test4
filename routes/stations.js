const express = require('express');
const router = express.Router();
const Station = require('../models/Station');
const auth = require('../middleware/auth');

// @route   GET api/stations
// @desc    Get all radio stations
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { genre, region } = req.query;
    let query = {};

    if (genre) {
      query.genre = genre;
    }

    if (region) {
      query.region = region;
    }

    const stations = await Station.find(query).sort({ createdAt: -1 });
    res.json(stations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/stations
// @desc    Add a new radio station
// @access  Private
router.post('/', auth, async (req, res) => {
  const { name, region, genre, streamURL, coverImage } = req.body;

  try {
    const newStation = new Station({
      name,
      region,
      genre,
      streamURL,
      coverImage
    });

    const station = await newStation.save();
    res.json(station);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/stations/:id
// @desc    Get station by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const station = await Station.findById(req.params.id);
    if (!station) {
      return res.status(404).json({ message: 'Station not found' });
    }
    res.json(station);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Station not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/stations/:id
// @desc    Delete a station
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const station = await Station.findById(req.params.id);

    if (!station) {
      return res.status(404).json({ message: 'Station not found' });
    }

    await station.deleteOne();
    res.json({ message: 'Station removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
