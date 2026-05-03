const pool = require('../config/db');

const isMember = async (projectId, userId) => {
  const r = await pool.query('SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2', [projectId, userId]);
  return r.rows[0] || null;
};

exports.createTask = async (req, res) => {
  const { projectId } = req.params;
  const { title, description, status, priority, due_date, assignee_id } = req.body;
  const member = await isMember(projectId, req.user.id);
  if (!member) return res.status(403).json({ error: 'Forbidden' });
  const result = await pool.query(
    `INSERT INTO tasks (title, description, status, priority, due_date, project_id, assignee_id, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [title, description, status || 'todo', priority || 'medium', due_date || null, projectId, assignee_id || null, req.user.id]
  );
  res.status(201).json(result.rows[0]);
};

exports.getTasks = async (req, res) => {
  const { projectId } = req.params;
  const member = await isMember(projectId, req.user.id);
  if (!member) return res.status(403).json({ error: 'Forbidden' });
  const result = await pool.query(
    `SELECT t.*, u.name as assignee_name FROM tasks t
     LEFT JOIN users u ON t.assignee_id = u.id
     WHERE t.project_id = $1 ORDER BY t.created_at DESC`,
    [projectId]
  );
  res.json(result.rows);
};

exports.updateTask = async (req, res) => {
  const { projectId, taskId } = req.params;
  const member = await isMember(projectId, req.user.id);
  if (!member) return res.status(403).json({ error: 'Forbidden' });
  const { title, description, status, priority, due_date, assignee_id } = req.body;
  const result = await pool.query(
    `UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description),
     status = COALESCE($3, status), priority = COALESCE($4, priority),
     due_date = COALESCE($5, due_date), assignee_id = COALESCE($6, assignee_id)
     WHERE id = $7 AND project_id = $8 RETURNING *`,
    [title, description, status, priority, due_date, assignee_id, taskId, projectId]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Task not found' });
  res.json(result.rows[0]);
};

exports.deleteTask = async (req, res) => {
  const { projectId, taskId } = req.params;
  const member = await isMember(projectId, req.user.id);
  if (!member || member.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  await pool.query('DELETE FROM tasks WHERE id = $1 AND project_id = $2', [taskId, projectId]);
  res.json({ message: 'Task deleted' });
};

exports.getDashboard = async (req, res) => {
  const stats = await pool.query(
    `SELECT
       COUNT(*) FILTER (WHERE t.status = 'todo') as todo,
       COUNT(*) FILTER (WHERE t.status = 'in_progress') as in_progress,
       COUNT(*) FILTER (WHERE t.status = 'done') as done,
       COUNT(*) FILTER (WHERE t.due_date < NOW() AND t.status != 'done') as overdue
     FROM tasks t
     JOIN project_members pm ON t.project_id = pm.project_id
     WHERE pm.user_id = $1`,
    [req.user.id]
  );
  const recent = await pool.query(
    `SELECT t.*, p.name as project_name, u.name as assignee_name FROM tasks t
     JOIN projects p ON t.project_id = p.id
     JOIN project_members pm ON t.project_id = pm.project_id
     LEFT JOIN users u ON t.assignee_id = u.id
     WHERE pm.user_id = $1 ORDER BY t.created_at DESC LIMIT 10`,
    [req.user.id]
  );
  res.json({ stats: stats.rows[0], recentTasks: recent.rows });
};
