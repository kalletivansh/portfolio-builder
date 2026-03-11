import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('portfolio.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS themes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    config TEXT NOT NULL -- JSON string containing colors, fonts, layout
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    bio TEXT,
    profile_picture TEXT,
    contact TEXT,
    role TEXT DEFAULT 'Student',
    theme_id INTEGER,
    FOREIGN KEY (theme_id) REFERENCES themes(id)
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    technologies TEXT,
    link TEXT,
    completion_date TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    proficiency INTEGER CHECK(proficiency BETWEEN 1 AND 5),
    category TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS experiences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    job_title TEXT NOT NULL,
    organization TEXT NOT NULL,
    duration TEXT,
    responsibilities TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed default themes if empty
const themeCount = db.prepare('SELECT COUNT(*) as count FROM themes').get() as { count: number };
if (themeCount.count === 0) {
  const insertTheme = db.prepare('INSERT INTO themes (name, config) VALUES (?, ?)');
  insertTheme.run('Modern Minimal', JSON.stringify({
    primary: '#141414',
    secondary: '#8E9299',
    background: '#FFFFFF',
    font: 'sans',
    layout: 'list'
  }));
  insertTheme.run('Tech Dark', JSON.stringify({
    primary: '#00FF00',
    secondary: '#8E9299',
    background: '#050505',
    font: 'mono',
    layout: 'grid'
  }));
  insertTheme.run('Elegant Serif', JSON.stringify({
    primary: '#5A5A40',
    secondary: '#A8A878',
    background: '#f5f5f0',
    font: 'serif',
    layout: 'magazine'
  }));
}

// Seed a default user if empty
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (userCount.count === 0) {
  db.prepare('INSERT INTO users (name, email, bio, role, theme_id) VALUES (?, ?, ?, ?, ?)').run(
    'John Doe',
    'john@example.com',
    'Passionate developer building the future.',
    'Developer',
    1
  );
}

export default db;
