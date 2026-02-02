const express = require('express');
const router = express.Router();
const activityController = require('../../controllers/activityController');
const authMiddleware = require('../../utils/authMiddleware');

// my recent activities
router.get('/recent', authMiddleware, activityController.getRecentActivities);

// all my activities
router.get('/', authMiddleware, activityController.getAllActivities);

// delete my old activities
router.delete('/cleanup', authMiddleware, activityController.deleteOldActivities);

module.exports = router;