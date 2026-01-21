const express = require('express');
const router = express.Router();
const Playlist = require('../models/Playlist');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET api/playlists
// @desc    Get user's playlists
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const playlists = await Playlist.find({ userId: req.user.id }).populate('songIds');
    res.json(playlists);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/playlists
// @desc    Create a new playlist
// @access  Private
router.post('/', auth, async (req, res) => {
  const { name } = req.body;

  try {
    const newPlaylist = new Playlist({
      userId: req.user.id,
      name,
      songIds: []
    });

    const playlist = await newPlaylist.save();

    // Add playlist to user
    const user = await User.findById(req.user.id);
    user.playlists.push(playlist.id);
    await user.save();

    res.json(playlist);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/playlists/:id
// @desc    Get playlist by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate('songIds');

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Make sure user owns playlist
    if (playlist.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(playlist);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Playlist not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   PUT api/playlists/:id/add/:songId
// @desc    Add song to playlist
// @access  Private
router.put('/:id/add/:songId', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Make sure user owns playlist
    if (playlist.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Check if song already in playlist
    if (playlist.songIds.includes(req.params.songId)) {
      return res.status(400).json({ message: 'Song already in playlist' });
    }

    playlist.songIds.push(req.params.songId);
    await playlist.save();

    const updatedPlaylist = await Playlist.findById(req.params.id).populate('songIds');
    res.json(updatedPlaylist);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/playlists/:id/remove/:songId
// @desc    Remove song from playlist
// @access  Private
router.put('/:id/remove/:songId', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Make sure user owns playlist
    if (playlist.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    playlist.songIds = playlist.songIds.filter(
      songId => songId.toString() !== req.params.songId
    );

    await playlist.save();

    const updatedPlaylist = await Playlist.findById(req.params.id).populate('songIds');
    res.json(updatedPlaylist);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/playlists/:id
// @desc    Delete playlist
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Make sure user owns playlist
    if (playlist.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await playlist.deleteOne();

    // Remove from user's playlists
    const user = await User.findById(req.user.id);
    user.playlists = user.playlists.filter(
      playlistId => playlistId.toString() !== req.params.id
    );
    await user.save();

    res.json({ message: 'Playlist removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
