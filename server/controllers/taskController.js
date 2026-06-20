const Task = require('../models/Task');

// @desc    Get all active user/admin tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sortBy, tag } = req.query;
    
    // Build query object
    let query = { isTrashed: false };

    // Role-based Access Control: 
    // Admins see all active tasks, regular users see tasks they created OR are assigned to in the 'team' array
    if (req.user.role !== 'admin') {
      query.$or = [
        { user: req.user.id },
        { team: req.user.id }
      ];
    }

    // Apply filters
    if (status && status !== 'all') {
      query.status = status;
    }
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    if (tag && tag !== 'all') {
      query.tag = tag;
    }
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Determine sort options
    let sortOptions = { createdAt: -1 }; // default: newest first
    if (sortBy === 'oldest') {
      sortOptions = { createdAt: 1 };
    } else if (sortBy === 'dueDate') {
      sortOptions = { dueDate: 1 }; // earliest due date first
    } else if (sortBy === 'priority') {
      sortOptions = { priority: 1 };
    }

    const tasks = await Task.find(query)
      .populate('team', 'name email role')
      .populate('user', 'name email')
      .sort(sortOptions);

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task (Admin only, or creator)
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tag, team, subTasks } = req.body;

    if (!title) {
      res.status(400);
      throw new Error('Task title is required');
    }

    // Regular users cannot create tasks in professional team setups (MERN_TM rule)
    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Access denied. Only administrators can create tasks.');
    }

    const task = await Task.create({
      user: req.user.id,
      title,
      description,
      status: status || 'pending',
      priority: priority || 'medium',
      dueDate,
      tag: tag || 'None',
      team: team || [],
      subTasks: subTasks || [],
    });

    const populatedTask = await Task.findById(task._id)
      .populate('team', 'name email role')
      .populate('user', 'name email');

    // Emit Socket.io event to all workspace members
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task_created', populatedTask);
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task details (Admins can update everything, Users can only update status)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tag, team, subTasks } = req.body;

    let task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Check permissions: User is either the task creator, assigned in the team, or an admin
    const isCreator = task.user.toString() === req.user.id;
    const isAssigned = task.team.some((id) => id.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAssigned && !isAdmin) {
      res.status(401);
      throw new Error('Not authorized to access or update this task');
    }

    // Role-based edits constraints:
    // If not Admin, they can ONLY update the task status and subTasks checklist!
    if (!isAdmin) {
      task.status = status !== undefined ? status : task.status;
      task.subTasks = subTasks !== undefined ? subTasks : task.subTasks;
    } else {
      // Admins (or creators) can edit everything
      task.title = title !== undefined ? title : task.title;
      task.description = description !== undefined ? description : task.description;
      task.status = status !== undefined ? status : task.status;
      task.priority = priority !== undefined ? priority : task.priority;
      task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
      task.tag = tag !== undefined ? tag : task.tag;
      task.team = team !== undefined ? team : task.team;
      task.subTasks = subTasks !== undefined ? subTasks : task.subTasks;
    }

    const updatedTask = await task.save();
    
    const populatedTask = await Task.findById(updatedTask._id)
      .populate('team', 'name email role')
      .populate('user', 'name email');

    // Emit Socket.io event globally
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task_updated', populatedTask);
    }

    res.json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Soft-delete / Trash task
// @route   PUT /api/tasks/:id/trash
// @access  Private/Admin
const trashTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Access denied. Only administrators can trash tasks.');
    }

    task.isTrashed = true;
    await task.save();

    // Emit socket event
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task_deleted', req.params.id);
    }

    res.json({ id: req.params.id, message: 'Task soft-deleted into Trash Bin.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Restore trashed task
// @route   PUT /api/tasks/:id/restore
// @access  Private/Admin
const restoreTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Access denied. Only administrators can restore tasks.');
    }

    task.isTrashed = false;
    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('team', 'name email role')
      .populate('user', 'name email');

    // Emit socket event
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task_created', populatedTask);
    }

    res.json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all trashed tasks
// @route   GET /api/tasks/trash/all
// @access  Private/Admin
const getTrashedTasks = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Access denied. Only administrators can access the Trash Bin.');
    }

    const tasks = await Task.find({ isTrashed: true })
      .populate('team', 'name email role')
      .populate('user', 'name email')
      .sort({ updatedAt: -1 });

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task permanently from database
// @route   DELETE /api/tasks/:id/permanent
// @access  Private/Admin
const deleteTaskPermanently = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Access denied. Only administrators can delete tasks permanently.');
    }

    await task.deleteOne();

    res.json({ id: req.params.id, message: 'Task deleted permanently from database.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task details populated
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('team', 'name email role')
      .populate('user', 'name email')
      .populate('activities.by', 'name email role');

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a subtask (checklist item) to a task
// @route   POST /api/tasks/:id/subtask
// @access  Private
const createSubTask = async (req, res, next) => {
  try {
    const { title, isCompleted } = req.body;
    if (!title) {
      res.status(400);
      throw new Error('Subtask title is required');
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Admins or assignees/creators can add subtasks
    const isCreator = task.user.toString() === req.user.id;
    const isAssigned = task.team.some((id) => id.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAssigned && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to add subtasks to this task');
    }

    task.subTasks.push({
      title,
      isCompleted: isCompleted || false,
    });

    // Add activity log for subtask creation
    task.activities.push({
      type: 'in_progress',
      activity: `Added subtask: "${title}"`,
      by: req.user.id,
    });

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('team', 'name email role')
      .populate('user', 'name email')
      .populate('activities.by', 'name email role');

    const io = req.app.get('socketio');
    if (io) {
      io.emit('task_updated', populatedTask);
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Post a comment activity to a task
// @route   POST /api/tasks/:id/activity
// @access  Private
const createTaskActivity = async (req, res, next) => {
  try {
    const { type, activity } = req.body;
    if (!activity) {
      res.status(400);
      throw new Error('Activity content/comment is required');
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    task.activities.push({
      type: type || 'commented',
      activity,
      by: req.user.id,
    });

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('team', 'name email role')
      .populate('user', 'name email')
      .populate('activities.by', 'name email role');

    const io = req.app.get('socketio');
    if (io) {
      io.emit('task_updated', populatedTask);
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard aggregated statistics
// @route   GET /api/tasks/dashboard/metrics
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const User = require('../models/User');

    let query = { isTrashed: false };
    if (req.user.role !== 'admin') {
      query.$or = [
        { user: req.user.id },
        { team: req.user.id }
      ];
    }

    const allActiveTasks = await Task.find(query);

    const statusCounts = {
      pending: 0,
      in_progress: 0,
      completed: 0,
      total: allActiveTasks.length,
    };

    const priorityCounts = {
      low: 0,
      medium: 0,
      high: 0,
    };

    allActiveTasks.forEach((t) => {
      if (statusCounts[t.status] !== undefined) {
        statusCounts[t.status]++;
      }
      if (priorityCounts[t.priority] !== undefined) {
        priorityCounts[t.priority]++;
      }
    });

    const recentTasks = await Task.find(query)
      .populate('team', 'name email role')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6);

    const recentUsers = await User.find({})
      .select('name email role isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      statusCounts,
      priorityCounts,
      recentTasks,
      recentUsers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  trashTask,
  restoreTask,
  getTrashedTasks,
  deleteTaskPermanently,
  getTaskById,
  createSubTask,
  createTaskActivity,
  getDashboardStats,
};
