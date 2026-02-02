const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const authMiddleware = require('../../utils/authMiddleware');

// Register me
router.post('/register', userController.register);

// Log me in
router.post('/login', userController.login);

// Update my nickname
router.put('/nickname', authMiddleware, userController.updateDashboardNickname);

// Get my profile
router.get('/profile', authMiddleware, userController.getUserProfile);

module.exports = router;