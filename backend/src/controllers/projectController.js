const pool = require('../config/db');

exports.createProject = async (req, res) => {
  const { name, description } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const proj = await client.query(
      'INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, req.user.id]
    );
    await client.query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
      [proj.rows[0].id, req.user.id, 'admin']
    );
    await client.query('COMMIT');
    res.status(201).json(proj.rows[0]);
  } catch {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Failed to create project' });
  } finally {
    client.release();
  }
};

exports.getProjects = async (req, res) => {
  const result = await pool.query(
    `SELECT p.*, pm.role FROM projects p
     JOIN project_members pm ON p.id = pm.project_id
     WHERE pm.user_id = $1 ORDER BY p.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
};

exports.getProject = async (req, res) => {
  const { id } = req.params;
  const proj = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
  if (!proj.rows[0]) return res.status(404).json({ error: 'Project not found' });
  const members = await pool.query(
    `SELECT u.id, u.name, u.email, pm.role FROM users u
     JOIN project_members pm ON u.id = pm.user_id WHERE pm.project_id = $1`,
    [id]
  );
  res.json({ ...proj.rows[0], members: members.rows });
};

exports.updateProject = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const member = await pool.query(
    'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (!member.rows[0] || member.rows[0].role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const result = await pool.query(
    'UPDATE projects SET name = $1, description = $2 WHERE id = $3 RETURNING *',
    [name, description, id]
  );
  res.json(result.rows[0]);
};

exports.deleteProject = async (req, res) => {
  const { id } = req.params;
  const member = await pool.query(
    'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (!member.rows[0] || member.rows[0].role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  await pool.query('DELETE FROM projects WHERE id = $1', [id]);
  res.json({ message: 'Project deleted' });
};

exports.addMember = async (req, res) => {
  const { id } = req.params;
  const { email, role = 'member' } = req.body;
  const admin = await pool.query(
    'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (!admin.rows[0] || admin.rows[0].role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const user = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (!user.rows[0]) return res.status(404).json({ error: 'User not found' });
  try {
    await pool.query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
      [id, user.rows[0].id, role]
    );
    res.json({ message: 'Member added' });
  } catch {
    res.status(400).json({ error: 'User already a member' });
  }
};

exports.removeMember = async (req, res) => {
  const { id, userId } = req.params;
  const admin = await pool.query(
    'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (!admin.rows[0] || admin.rows[0].role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  await pool.query('DELETE FROM project_members WHERE project_id = $1 AND user_id = $2', [id, userId]);
  res.json({ message: 'Member removed' });
};
