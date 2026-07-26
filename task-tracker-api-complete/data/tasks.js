// In-memory data store.
// Project 2 is deliberately pre-database — this array simulates persistence
// for now. Swapping this module for a real DB layer later won't require
// touching the controllers, since they only call these functions.

let tasks = [
  {
    id: 1,
    title: 'Set up project repository',
    completed: true,
    priority: 'medium',
    createdAt: new Date('2026-01-10').toISOString(),
  },
  {
    id: 2,
    title: 'Design the API contract',
    completed: false,
    priority: 'high',
    createdAt: new Date('2026-01-11').toISOString(),
  },
];

let nextId = 3;

function getAll() {
  return tasks;
}

function getById(id) {
  return tasks.find(task => task.id === id);
}

function create({ title, priority = 'medium' }) {
  const task = {
    id: nextId++,
    title,
    completed: false,
    priority,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
}

function update(id, updates) {
  const task = getById(id);
  if (!task) return null;
  Object.assign(task, updates);
  return task;
}

function remove(id) {
  const index = tasks.findIndex(task => task.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

module.exports = { getAll, getById, create, update, remove };
