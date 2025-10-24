const express = require('express');
const router = express.Router();
const auth = require('./auth');
const games = require('./games');
const dev = require('./dev');
const admin = require('./admin');

router.use('/auth', auth);
router.use('/games', games);
router.use('/dev', dev);
router.use('/admin', admin);

module.exports = router;
