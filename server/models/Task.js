const mongoose = require('mongoose');

const taskSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    team: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    title: {
      type: String,
      required: [true, 'Please add a task title'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
    priority: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: {
      type: Date,
    },
    tag: {
      type: String,
      enum: ['Feature', 'Bug', 'Design', 'Marketing', 'Research', 'None'],
      default: 'None',
    },
    subTasks: [
      {
        title: String,
        isCompleted: { type: Boolean, default: false },
        date: { type: Date, default: Date.now }
      }
    ],
    assets: [String],
    activities: [
      {
        type: {
          type: String,
          default: 'assigned',
          enum: ['assigned', 'started', 'in_progress', 'bug', 'completed', 'commented'],
        },
        activity: { type: String, required: true },
        date: { type: Date, default: Date.now },
        by: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],
    isTrashed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Register database indexes to optimize MongoDB queries (boost search/filter times)
taskSchema.index({ user: 1 });
taskSchema.index({ team: 1 });
taskSchema.index({ isTrashed: 1 });
taskSchema.index({ status: 1 });

module.exports = mongoose.model('Task', taskSchema);
