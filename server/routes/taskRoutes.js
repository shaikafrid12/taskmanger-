const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

// Protect all routes in this router
router.use(protect);

// Static routes first to avoid matching :id wildcard
router.get('/trash/all', getTrashedTasks);
router.get('/dashboard/metrics', getDashboardStats);

router.route('/')
  .get(getTasks)
  .post(createTask);

router.route('/:id')
  .get(getTaskById)
  .put(updateTask);

router.post('/:id/subtask', createSubTask);
router.post('/:id/activity', createTaskActivity);

router.put('/:id/trash', trashTask);
router.put('/:id/restore', restoreTask);
router.delete('/:id/permanent', deleteTaskPermanently);

module.exports = router;
