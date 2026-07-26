const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];

/**
 * Validates the body of a POST /api/tasks request.
 * Two layers, matching the brief's "Gatekeeper Rule":
 *   1. Syntactic — is the shape/type correct?
 *   2. Semantic  — is the value actually valid (e.g. an allowed priority)?
 */
function validateCreateTask(req, res, next) {
  const errors = [];
  const { title, priority } = req.body;

  // Syntactic validation
  if (title === undefined || title === null) {
    errors.push('title is required.');
  } else if (typeof title !== 'string') {
    errors.push('title must be a string.');
  } else if (title.trim().length === 0) {
    errors.push('title cannot be empty.');
  } else if (title.length > 140) {
    errors.push('title must be 140 characters or fewer.');
  }

  // Semantic validation (optional field, but must be a known value if present)
  if (priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
    errors.push(`priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}.`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  next();
}

/**
 * Validates the body of a PUT/PATCH /api/tasks/:id request.
 * All fields are optional here, but whatever is present must be valid.
 */
function validateUpdateTask(req, res, next) {
  const errors = [];
  const { title, completed, priority } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('title must be a non-empty string.');
    }
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push('completed must be a boolean.');
  }

  if (priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
    errors.push(`priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}.`);
  }

  if (Object.keys(req.body).length === 0) {
    errors.push('Request body cannot be empty.');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  next();
}

/**
 * Validates that :id in the URL is a positive integer before it ever
 * reaches the controller — a malformed ID should never hit the data layer.
 */
function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Validation failed', details: ['id must be a positive integer.'] });
  }
  req.params.id = id;
  next();
}

module.exports = { validateCreateTask, validateUpdateTask, validateIdParam };
