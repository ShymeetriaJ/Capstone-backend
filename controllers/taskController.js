const Task = require('../models/Task');
const Project = require('../models/Project');
const Activity = require('../models/Activity');

// log my activities helper function
const logActivity = async (userId, action, targetType, targetId, targetName) => {
  try {
    const activity = new Activity({
      user: userId,
      action,
      targetType,
      targetId,
      targetName
    });
    await activity.save();
  } catch (err) {
    console.error('Error logging activity:', err);
  }
};

// Create a new task
exports.createTask = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }

    const { title, description, status, dueDate } = req.body;

    const task = new Task({
      title,
      description,
      status: status || 'To Do',
      dueDate,
      project: req.params.projectId
    });

    await task.save();

    // Log it
    await logActivity(req.user.userId, 'created task', 'Task', task._id, task.title);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all my projects
exports.getTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }
    
    const filter = { project: req.params.projectId };
 
    // status filter 
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // due date filter 
    if (req.query.dueSoon === 'true') {
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
      filter.dueDate = { $lte: threeDaysFromNow, $gte: new Date() };
    }

    // overdue filter
    if (req.query.overdue === 'true') {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $ne: 'Completed' };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update my task
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findById(task.project);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }

    const { title, description, status, dueDate } = req.body;

    const oldStatus = task.status;

    task.title = title || task.title;
    task.description = description || task.description;
    task.status = status || task.status;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;

    await task.save();

    // Log it if changed to Completed
    if (oldStatus !== 'Completed' && task.status === 'Completed') {
      await logActivity(req.user.userId, 'completed task', 'Task', task._id, task.title);
    } else {
      await logActivity(req.user.userId, 'updated task', 'Task', task._id, task.title);
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete my task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findById(task.project);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }

    const taskTitle = task.title;

    await Task.findByIdAndDelete(req.params.taskId);

    // Log it
    await logActivity(req.user.userId, 'deleted task', 'Task', req.params.taskId, taskTitle);

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};