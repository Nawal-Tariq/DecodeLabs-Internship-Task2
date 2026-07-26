const express = require('express');
const router = express.Router();

const {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/tasksController');

const {
  validateCreateTask,
  validateUpdateTask,
  validateIdParam,
} = require('../middleware/validateTask');

// Resource: /api/tasks — plural noun, no verbs in the URL.
router.get('/', listTasks);
router.post('/', validateCreateTask, createTask);

router.get('/:id', validateIdParam, getTask);
router.put('/:id', validateIdParam, validateUpdateTask, updateTask);
router.delete('/:id', validateIdParam, deleteTask);

module.exports = router;
