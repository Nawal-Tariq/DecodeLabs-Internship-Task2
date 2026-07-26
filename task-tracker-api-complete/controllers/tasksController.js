const tasksStore = require('../data/tasks');

// GET /api/tasks — optionally filter with ?completed=true|false
function listTasks(req, res) {
  let tasks = tasksStore.getAll();

  if (req.query.completed !== undefined) {
    const wantCompleted = req.query.completed === 'true';
    tasks = tasks.filter(task => task.completed === wantCompleted);
  }

  res.status(200).json({ count: tasks.length, tasks });
}

// GET /api/tasks/:id
function getTask(req, res) {
  const task = tasksStore.getById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: `Task with id ${req.params.id} not found` });
  }
  res.status(200).json(task);
}

// POST /api/tasks
function createTask(req, res) {
  const task = tasksStore.create(req.body);
  // 201 Created + Location header, per REST convention for a new resource.
  res.status(201).location(`/api/tasks/${task.id}`).json(task);
}

// PUT/PATCH /api/tasks/:id
function updateTask(req, res) {
  const updated = tasksStore.update(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: `Task with id ${req.params.id} not found` });
  }
  res.status(200).json(updated);
}

// DELETE /api/tasks/:id
function deleteTask(req, res) {
  const existed = tasksStore.remove(req.params.id);
  if (!existed) {
    return res.status(404).json({ error: `Task with id ${req.params.id} not found` });
  }
  // 204 No Content — successful delete, nothing to return.
  res.status(204).send();
}

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask };
