const Project = require('../models/Project');
const AuditLog = require('../models/AuditLog');
const redisCache = require('../config/redisCache');

// Get projects with pagination, search, and role filters
const getProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status || '';
    const clientId = req.query.clientId || '';

    const skip = (page - 1) * limit;
    let query = {};

    // Clients can only access assigned projects
    if (req.user.role === 'Client') {
      query.client = req.user._id;
    }

    if (search) {
      query.projectName = { $regex: search, $options: 'i' };
    }

    if (status) {
      query.status = status;
    }

    if (req.user.role === 'Freelancer' && clientId) {
      query.client = clientId;
    }

    // Check cache
    const cacheKey = `projects:${req.user._id}:${page}:${limit}:${search}:${status}:${clientId}`;
    const cachedData = await redisCache.get(cacheKey);
    if (cachedData) {
      return res.status(200).json(cachedData);
    }

    const projects = await Project.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('client', 'name email');

    const totalProjects = await Project.countDocuments(query);

    const responseData = {
      projects,
      pagination: {
        totalProjects,
        currentPage: page,
        totalPages: Math.ceil(totalProjects / limit) || 1,
        limit
      }
    };

    await redisCache.set(cacheKey, responseData, 30);
    res.status(200).json(responseData);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single project details
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('client', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'Client' && project.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new project (Freelancer only)
const createProject = async (req, res) => {
  try {
    const { projectName, description, clientId } = req.body;

    if (!projectName || !clientId) {
      return res.status(400).json({ message: 'Please provide project name and client' });
    }

    const project = await Project.create({
      projectName: projectName.trim(),
      description: description ? description.trim() : '',
      client: clientId
    });

    await redisCache.flush();

    await AuditLog.create({
      projectId: project._id,
      action: 'PROJECT_CREATED',
      performedBy: req.user._id,
      details: `Project "${projectName}" was created`
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update project status/details
const updateProject = async (req, res) => {
  try {
    const { projectName, description, status } = req.body;

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { projectName, description, status },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await redisCache.flush();

    if (status) {
      await AuditLog.create({
        projectId: project._id,
        action: 'PROJECT_STATUS_UPDATED',
        performedBy: req.user._id,
        details: `Project status changed to "${status}"`
      });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await redisCache.flush();

    await AuditLog.create({
      projectId: req.params.id,
      action: 'PROJECT_DELETED',
      performedBy: req.user._id,
      details: `Project "${project.projectName}" was deleted`
    });

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Project stats for dashboard
const getProjectStats = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const inProgress = await Project.countDocuments({ status: 'In Progress' });
    const underReview = await Project.countDocuments({ status: 'Under Review' });
    const completed = await Project.countDocuments({ status: 'Completed' });

    res.status(200).json({
      totalProjects,
      inProgress,
      underReview,
      completed
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectStats
};