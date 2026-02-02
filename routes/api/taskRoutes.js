const express = require('express');
const router = express.Router();
const taskController = require('../../controllers/taskController');
const authMiddleware = require('../../utils/authMiddleware');

// new task
router.post('/:projectId/tasks', authMiddleware, taskController.createTask);

// get all my tasks
router.get('/:projectId/tasks', authMiddleware, taskController.getTasks);

// update my tasks
router.put('/:projectId/tasks/:taskId', authMiddleware, taskController.updateTask);

// delete my tasks
router.delete('/:projectId/tasks/:taskId', authMiddleware, taskController.deleteTask);

module.exports = router;




