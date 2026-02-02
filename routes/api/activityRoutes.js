const express = require('express');
const router = express.Router();
const Activity = require('../../models/Activity');
const Project = require('../../models/Project');
const User = require('../../models/User');
const Task = require('../../models/Task');
const authMiddleware = require('../../utils/authMiddleware');