const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Task = require('./models/Task');

// Load environment variables
dotenv.config();

const clearDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB. Clearing database collections...');

    // Delete all users
    const userRes = await User.deleteMany({});
    console.log(`Successfully removed all users! Total: ${userRes.deletedCount} users deleted.`);

    // Delete all tasks
    const taskRes = await Task.deleteMany({});
    console.log(`Successfully removed all tasks! Total: ${taskRes.deletedCount} tasks deleted.`);

    console.log('Database reset completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error(`Error resetting database: ${error.message}`);
    process.exit(1);
  }
};

clearDatabase();
