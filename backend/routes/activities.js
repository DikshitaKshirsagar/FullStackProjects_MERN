const express = require('express');
const auth = require('../middleware/auth');
const activityController = require('../controllers/activityController');

const router = express.Router();

router.get('/', auth, activityController.getActivityHistory);

module.exports = router;
