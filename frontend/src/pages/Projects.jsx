import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [showForm, setShowForm] = useState(false);

  const load = () => api.get('/projects').then(r => setProjects(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await api.post('/projects', form);
    setForm({ name: '', description: '' });
    setShowForm(false);
    load();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Projects</h2>
        <button onClick={() => setShowForm(!showForm)}>+ New Project</button>
      </div>
      {showForm && (
        <form className="inline-form" onSubmit={create}>
          <input placeholder="Project name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <button type="submit">Create</button>
          <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
        </form>
      )}
      <div className="project-grid">
        {projects.length === 0 && <p className="empty">No projects yet. Create one to get started!</p>}
        {projects.map(p => (
          <Link key={p.id} to={`/projects/${p.id}`} className="project-card">
            <h3>{p.name}</h3>
            {p.description && <p>{p.description}</p>}
            <span className={`role-badge ${p.role}`}>{p.role}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
