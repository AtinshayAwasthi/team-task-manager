import { useEffect, useState } from 'react';
import api from '../api/client';
import { Link } from 'react-router-dom';

const statusColor = { todo: '#6c757d', in_progress: '#0d6efd', done: '#198754' };
const priorityColor = { low: '#198754', medium: '#fd7e14', high: '#dc3545' };

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard/dashboard').then(r => setData(r.data));
  }, []);

  if (!data) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <h2>Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card"><span className="stat-num">{data.stats.todo}</span><span>To Do</span></div>
        <div className="stat-card blue"><span className="stat-num">{data.stats.in_progress}</span><span>In Progress</span></div>
        <div className="stat-card green"><span className="stat-num">{data.stats.done}</span><span>Done</span></div>
        <div className="stat-card red"><span className="stat-num">{data.stats.overdue}</span><span>Overdue</span></div>
      </div>
      <h3>Recent Tasks</h3>
      <div className="task-list">
        {data.recentTasks.length === 0 && <p className="empty">No tasks yet. <Link to="/projects">Create a project</Link> to get started.</p>}
        {data.recentTasks.map(t => (
          <div key={t.id} className="task-card">
            <div className="task-header">
              <span className="task-title">{t.title}</span>
              <span className="badge" style={{ background: statusColor[t.status] }}>{t.status.replace('_', ' ')}</span>
            </div>
            <div className="task-meta">
              <span className="badge" style={{ background: priorityColor[t.priority] }}>{t.priority}</span>
              <span>📁 {t.project_name}</span>
              {t.assignee_name && <span>👤 {t.assignee_name}</span>}
              {t.due_date && <span>📅 {new Date(t.due_date).toLocaleDateString()}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
