const express = require('express');
const router = express.Router();
const { translateText, getLanguages } = require('../controllers/translateController');

router.post('/', translateText);
router.get('/languages', getLanguages);

module.exports = router;
