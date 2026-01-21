const express = require('express');
const router = express.Router();
const Song = require('../models/Song');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET api/songs
// @desc    Get all songs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { genre, search } = req.query;
    let query = {};

    if (genre) {
      query.genre = genre;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } }
      ];
    }

    const songs = await Song.find(query).sort({ createdAt: -1 });
    res.json(songs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/songs
// @desc    Add a new song
// @access  Private
router.post('/', auth, async (req, res) => {
  const { title, artist, genre, audioURL, coverImage, duration } = req.body;

  try {
    const newSong = new Song({
      title,
      artist,
      genre,
      audioURL,
      coverImage,
      duration
    });

    const song = await newSong.save();
    res.json(song);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/songs/:id
// @desc    Get song by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }
    res.json(song);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Song not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   POST api/songs/favorite/:id
// @desc    Add song to favorites
// @access  Private
router.post('/favorite/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // Check if already in favorites
    if (user.favorites.includes(req.params.id)) {
      return res.status(400).json({ message: 'Song already in favorites' });
    }

    user.favorites.push(req.params.id);
    await user.save();

    res.json({ message: 'Song added to favorites', favorites: user.favorites });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/songs/favorite/:id
// @desc    Remove song from favorites
// @access  Private
router.delete('/favorite/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    user.favorites = user.favorites.filter(
      favId => favId.toString() !== req.params.id
    );

    await user.save();

    res.json({ message: 'Song removed from favorites', favorites: user.favorites });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/songs/:id
// @desc    Delete a song
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    await song.deleteOne();
    res.json({ message: 'Song removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
