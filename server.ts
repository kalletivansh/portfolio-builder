import express from 'express';
import { createServer as createViteServer } from 'vite';
import db from './src/db.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // User Profile
  app.get('/api/user/:id', (req, res) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    res.json(user);
  });

  app.put('/api/user/:id', (req, res) => {
    const { name, email, bio, profile_picture, contact, role, theme_id } = req.body;
    db.prepare(`
      UPDATE users 
      SET name = ?, email = ?, bio = ?, profile_picture = ?, contact = ?, role = ?, theme_id = ?
      WHERE id = ?
    `).run(name, email, bio, profile_picture, contact, role, theme_id, req.params.id);
    res.json({ success: true });
  });

  // Projects
  app.get('/api/user/:id/projects', (req, res) => {
    const projects = db.prepare('SELECT * FROM projects WHERE user_id = ?').all(req.params.id);
    res.json(projects);
  });

  app.post('/api/projects', (req, res) => {
    const { user_id, title, description, technologies, link, completion_date } = req.body;
    const result = db.prepare(`
      INSERT INTO projects (user_id, title, description, technologies, link, completion_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(user_id, title, description, technologies, link, completion_date);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete('/api/projects/:id', (req, res) => {
    db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Skills
  app.get('/api/user/:id/skills', (req, res) => {
    const skills = db.prepare('SELECT * FROM skills WHERE user_id = ?').all(req.params.id);
    res.json(skills);
  });

  app.post('/api/skills', (req, res) => {
    const { user_id, name, proficiency, category } = req.body;
    const result = db.prepare(`
      INSERT INTO skills (user_id, name, proficiency, category)
      VALUES (?, ?, ?, ?)
    `).run(user_id, name, proficiency, category);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete('/api/skills/:id', (req, res) => {
    db.prepare('DELETE FROM skills WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Experience
  app.get('/api/user/:id/experience', (req, res) => {
    const experience = db.prepare('SELECT * FROM experiences WHERE user_id = ?').all(req.params.id);
    res.json(experience);
  });

  app.post('/api/experience', (req, res) => {
    const { user_id, job_title, organization, duration, responsibilities } = req.body;
    const result = db.prepare(`
      INSERT INTO experiences (user_id, job_title, organization, duration, responsibilities)
      VALUES (?, ?, ?, ?, ?)
    `).run(user_id, job_title, organization, duration, responsibilities);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete('/api/experience/:id', (req, res) => {
    db.prepare('DELETE FROM experiences WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Themes
  app.get('/api/themes', (req, res) => {
    const themes = db.prepare('SELECT * FROM themes').all();
    res.json(themes);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
