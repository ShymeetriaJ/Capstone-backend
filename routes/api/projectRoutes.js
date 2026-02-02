const express = require('express');
const router = express.Router();
const projectController = require('../../controllers/projectController');
const authMiddleware = require('../../utils/authMiddleware');

// My new project
router.post('/', authMiddleware, projectController.createProject);

// Get all my projects 
router.get('/', authMiddleware, projectController.getProjects);

// Get one project
router.get('/:id', authMiddleware, projectController.getProjectById);

// Update my project
router.put('/:id', authMiddleware, projectController.updateProject);

// Delete my project
router.delete('/:id', authMiddleware, projectController.deleteProject);

module.exports = router;