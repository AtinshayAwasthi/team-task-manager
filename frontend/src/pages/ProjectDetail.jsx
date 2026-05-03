import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const statusColor = { todo: '#6c757d', in_progress: '#0d6efd', done: '#198754' };
const priorityColor = { low: '#198754', medium: '#fd7e14', high: '#dc3545' };

const STATUSES = ['todo', 'in_progress', 'done'];

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [myRole, setMyRole] = useState('member');
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', due_date: '', assignee_id: '' });
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState('all');

  const loadProject = () => api.get(`/projects/${id}`).then(r => {
    setProject(r.data);
    const me = r.data.members.find(m => m.id === user.id);
    if (me) setMyRole(me.role);
  });
  const loadTasks = () => api.get(`/projects/${id}/tasks`).then(r => setTasks(r.data));

  useEffect(() => { loadProject(); loadTasks(); }, [id]);

  const createTask = async (e) => {
    e.preventDefault();
    await api.post(`/projects/${id}/tasks`, taskForm);
    setTaskForm({ title: '', description: '', priority: 'medium', due_date: '', assignee_id: '' });
    setShowTaskForm(false);
    loadTasks();
  };

  const updateStatus = async (taskId, status) => {
    await api.put(`/projects/${id}/tasks/${taskId}`, { status });
    loadTasks();
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/projects/${id}/tasks/${taskId}`);
    loadTasks();
  };

  const saveEditTask = async (e) => {
    e.preventDefault();
    await api.put(`/projects/${id}/tasks/${editTask.id}`, editTask);
    setEditTask(null);
    loadTasks();
  };

  const addMember = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail });
      setMemberEmail('');
      setShowMemberForm(false);
      loadProject();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add member');
    }
  };

  const removeMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    await api.delete(`/projects/${id}/members/${userId}`);
    loadProject();
  };

  const deleteProject = async () => {
    if (!confirm('Delete this project and all its tasks?')) return;
    await api.delete(`/projects/${id}`);
    navigate('/projects');
  };

  const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  if (!project) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>{project.name}</h2>
          {project.description && <p className="subtitle">{project.description}</p>}
        </div>
        <div className="header-actions">
          {myRole === 'admin' && <button className="btn-danger" onClick={deleteProject}>Delete Project</button>}
        </div>
      </div>

      {/* Members */}
      <div className="section">
        <div className="section-header">
          <h3>Members ({project.members.length})</h3>
          {myRole === 'admin' && <button onClick={() => setShowMemberForm(!showMemberForm)}>+ Add Member</button>}
        </div>
        {showMemberForm && (
          <form className="inline-form" onSubmit={addMember}>
            <input placeholder="Member email" type="email" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} required />
            <button type="submit">Add</button>
            <button type="button" className="btn-secondary" onClick={() => setShowMemberForm(false)}>Cancel</button>
          </form>
        )}
        <div className="members-list">
          {project.members.map(m => (
            <div key={m.id} className="member-item">
              <span>{m.name} <small>({m.email})</small></span>
              <span className={`role-badge ${m.role}`}>{m.role}</span>
              {myRole === 'admin' && m.id !== user.id && (
                <button className="btn-sm btn-danger" onClick={() => removeMember(m.id)}>Remove</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      <div className="section">
        <div className="section-header">
          <h3>Tasks</h3>
          <div className="header-actions">
            <select value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <button onClick={() => setShowTaskForm(!showTaskForm)}>+ New Task</button>
          </div>
        </div>

        {showTaskForm && (
          <form className="task-form" onSubmit={createTask}>
            <input placeholder="Task title" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
            <input placeholder="Description" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
            <div className="form-row">
              <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input type="date" value={taskForm.due_date} onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })} />
              <select value={taskForm.assignee_id} onChange={e => setTaskForm({ ...taskForm, assignee_id: e.target.value })}>
                <option value="">Unassigned</option>
                {project.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="form-actions">
              <button type="submit">Create Task</button>
              <button type="button" className="btn-secondary" onClick={() => setShowTaskForm(false)}>Cancel</button>
            </div>
          </form>
        )}

        {editTask && (
          <form className="task-form" onSubmit={saveEditTask}>
            <input value={editTask.title} onChange={e => setEditTask({ ...editTask, title: e.target.value })} required />
            <input value={editTask.description || ''} onChange={e => setEditTask({ ...editTask, description: e.target.value })} />
            <div className="form-row">
              <select value={editTask.priority} onChange={e => setEditTask({ ...editTask, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <select value={editTask.status} onChange={e => setEditTask({ ...editTask, status: e.target.value })}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
              <input type="date" value={editTask.due_date ? editTask.due_date.split('T')[0] : ''} onChange={e => setEditTask({ ...editTask, due_date: e.target.value })} />
              <select value={editTask.assignee_id || ''} onChange={e => setEditTask({ ...editTask, assignee_id: e.target.value })}>
                <option value="">Unassigned</option>
                {project.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="form-actions">
              <button type="submit">Save</button>
              <button type="button" className="btn-secondary" onClick={() => setEditTask(null)}>Cancel</button>
            </div>
          </form>
        )}

        <div className="kanban">
          {STATUSES.map(status => (
            <div key={status} className="kanban-col">
              <h4 className="kanban-title" style={{ borderColor: statusColor[status] }}>
                {status.replace('_', ' ').toUpperCase()}
                <span className="count">{tasks.filter(t => t.status === status).length}</span>
              </h4>
              {filteredTasks.filter(t => t.status === status).map(t => {
                const isOverdue = t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done';
                return (
                  <div key={t.id} className={`task-card ${isOverdue ? 'overdue' : ''}`}>
                    <div className="task-header">
                      <span className="task-title">{t.title}</span>
                      <span className="badge" style={{ background: priorityColor[t.priority] }}>{t.priority}</span>
                    </div>
                    {t.description && <p className="task-desc">{t.description}</p>}
                    <div className="task-meta">
                      {t.assignee_name && <span>👤 {t.assignee_name}</span>}
                      {t.due_date && <span className={isOverdue ? 'overdue-text' : ''}>📅 {new Date(t.due_date).toLocaleDateString()}</span>}
                    </div>
                    <div className="task-actions">
                      <select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}>
                        {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                      <button className="btn-sm" onClick={() => setEditTask(t)}>Edit</button>
                      {myRole === 'admin' && <button className="btn-sm btn-danger" onClick={() => deleteTask(t.id)}>Del</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
