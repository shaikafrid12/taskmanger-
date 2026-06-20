const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please fill in all fields');
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    // First registered user becomes Admin automatically to make testing seamless
    const isFirstUser = (await User.countDocuments({})) === 0;
    const assignedRole = isFirstUser ? 'admin' : (role || 'user');

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please enter email and password');
    }

    // Check for user
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // Validate active status
      if (!user.isActive) {
        res.status(403);
        throw new Error('Your account has been deactivated by an administrator.');
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/auth/users
// @access  Private
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status
// @route   PUT /api/auth/users/:id/toggle
// @access  Private/Admin
const toggleUserActive = async (req, res, next) => {
  try {
    const userToToggle = await User.findById(req.params.id);

    if (!userToToggle) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent deactivating own account
    if (userToToggle._id.toString() === req.user.id) {
      res.status(400);
      throw new Error('You cannot deactivate your own account.');
    }

    userToToggle.isActive = !userToToggle.isActive;
    await userToToggle.save();

    res.json({
      _id: userToToggle._id,
      name: userToToggle.name,
      isActive: userToToggle.isActive,
      message: `User successfully ${userToToggle.isActive ? 'activated' : 'deactivated'}.`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user permanently from workspace
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    // Only administrators can remove users
    if (req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Access denied. Only administrators can delete members.');
    }

    const userToDelete = await User.findById(req.params.id);

    if (!userToDelete) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent deleting own account
    if (userToDelete._id.toString() === req.user.id) {
      res.status(400);
      throw new Error('You cannot remove your own active administrator account.');
    }

    await userToDelete.deleteOne();

    res.json({
      id: req.params.id,
      message: 'Teammate removed successfully from workspace.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  getUsers,
  toggleUserActive,
  deleteUser,
};
