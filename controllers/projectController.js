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

// create a new project
exports.createProject = async (req, res) => {
  try {
    const { name, description, status, dueDate } = req.body;

    const project = new Project({
      name,
      description,
      status: status || 'To Do',
      dueDate,
      user: req.user.userId
    });

    await project.save();

    // Log it
    await logActivity(req.user.userId, 'created project', 'Project', project._id, project.name);

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// get all my projects 
exports.getProjects = async (req, res) => {
  try {
    
    const filter = { user: req.user.userId };
    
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

    const projects = await Project.find(filter).sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// get my single project by  the ID
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update my project
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }

    const { name, description, status, dueDate } = req.body;
    
    const oldStatus = project.status;

    project.name = name || project.name;
    project.description = description || project.description;
    project.status = status || project.status;
    project.dueDate = dueDate !== undefined ? dueDate : project.dueDate;

    await project.save();

    // Log it if changed to Completed
    if (oldStatus !== 'Completed' && project.status === 'Completed') {
      await logActivity(req.user.userId, 'completed project', 'Project', project._id, project.name);
    } else {
      await logActivity(req.user.userId, 'updated project', 'Project', project._id, project.name);
    }

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete my project
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'You are not authorized' });
    }

    const projectName = project.name;

    await Project.findByIdAndDelete(req.params.id);

    // Log it
    await logActivity(req.user.userId, 'deleted project', 'Project', req.params.id, projectName);

    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};