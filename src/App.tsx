import React, { useState, useEffect } from 'react';
import { User, Project, Skill, Experience, Theme } from './types';
import { 
  User as UserIcon, 
  Briefcase, 
  Code, 
  History, 
  Palette, 
  Eye, 
  Plus, 
  Trash2, 
  Save,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const API_BASE = '/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const userId = 1; // Default user for demo

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [u, p, s, e, t] = await Promise.all([
        fetch(`${API_BASE}/user/${userId}`).then(res => res.json()),
        fetch(`${API_BASE}/user/${userId}/projects`).then(res => res.json()),
        fetch(`${API_BASE}/user/${userId}/skills`).then(res => res.json()),
        fetch(`${API_BASE}/user/${userId}/experience`).then(res => res.json()),
        fetch(`${API_BASE}/themes`).then(res => res.json()),
      ]);
      setUser(u);
      setProjects(p);
      setSkills(s);
      setExperiences(e);
      setThemes(t);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-zinc-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-zinc-900"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-zinc-200 p-6 z-20">
        <div className="mb-10">
          <h1 className="text-xl font-bold tracking-tight">Portfolio Builder</h1>
          <p className="text-xs text-zinc-500 mt-1">Session-based System</p>
        </div>

        <nav className="space-y-1">
          <NavItem active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<UserIcon size={18} />} label="Profile" />
          <NavItem active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={<Briefcase size={18} />} label="Projects" />
          <NavItem active={activeTab === 'skills'} onClick={() => setActiveTab('skills')} icon={<Code size={18} />} label="Skills" />
          <NavItem active={activeTab === 'experience'} onClick={() => setActiveTab('experience')} icon={<History size={18} />} label="Experience" />
          <NavItem active={activeTab === 'themes'} onClick={() => setActiveTab('themes')} icon={<Palette size={18} />} label="Themes" />
          <div className="pt-4 mt-4 border-t border-zinc-100">
            <NavItem active={activeTab === 'preview'} onClick={() => setActiveTab('preview')} icon={<Eye size={18} />} label="Live Preview" />
          </div>
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="p-3 bg-zinc-900 rounded-xl text-white">
            <p className="text-xs opacity-70">Logged in as</p>
            <p className="text-sm font-medium truncate">{user?.name}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-10 max-w-5xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'profile' && user && (
              <ProfileForm user={user} onSave={fetchData} showMessage={showMessage} themes={themes} />
            )}
            {activeTab === 'projects' && (
              <ProjectsList projects={projects} userId={userId} onUpdate={fetchData} showMessage={showMessage} />
            )}
            {activeTab === 'skills' && (
              <SkillsList skills={skills} userId={userId} onUpdate={fetchData} showMessage={showMessage} />
            )}
            {activeTab === 'experience' && (
              <ExperienceList experiences={experiences} userId={userId} onUpdate={fetchData} showMessage={showMessage} />
            )}
            {activeTab === 'themes' && user && (
              <ThemeSelection user={user} themes={themes} onUpdate={fetchData} showMessage={showMessage} projectsCount={projects.length} />
            )}
            {activeTab === 'preview' && user && (
              <PortfolioPreview user={user} projects={projects} skills={skills} experiences={experiences} themes={themes} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Toast Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 px-6 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2 ${
              message.type === 'success' ? 'bg-zinc-900 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {message.type === 'success' && <CheckCircle2 size={18} />}
            <span>{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-zinc-900 text-white shadow-md' 
          : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
      }`}
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

// --- Sub-components ---

function ProfileForm({ user, onSave, showMessage, themes }: { user: User, onSave: () => void, showMessage: (t: string) => void, themes: Theme[] }) {
  const [formData, setFormData] = useState(user);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      onSave();
      showMessage('Profile updated successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Personal Profile</h2>
        <p className="text-zinc-500 mt-2">Manage your basic information and bio.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Full Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Email Address</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
              value={formData.email || ''}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Professional Bio</label>
          <textarea
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
            value={formData.bio || ''}
            onChange={e => setFormData({ ...formData, bio: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Role</label>
            <select
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all bg-white"
              value={formData.role || ''}
              onChange={e => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="Developer">Developer</option>
              <option value="Designer">Designer</option>
              <option value="Student">Student</option>
              <option value="Professional">Professional</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Contact / Social Link</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
              value={formData.contact || ''}
              onChange={e => setFormData({ ...formData, contact: e.target.value })}
              placeholder="LinkedIn or Portfolio URL"
            />
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-md font-medium"
        >
          <Save size={18} />
          Save Changes
        </button>
      </form>
    </div>
  );
}

function ProjectsList({ projects, userId, onUpdate, showMessage }: { projects: Project[], userId: number, onUpdate: () => void, showMessage: (t: string) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    technologies: '',
    link: '',
    completion_date: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProject, user_id: userId }),
      });
      setNewProject({ title: '', description: '', technologies: '', link: '', completion_date: '' });
      setShowForm(false);
      onUpdate();
      showMessage('Project added successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await fetch(`${API_BASE}/projects/${id}`, { method: 'DELETE' });
      onUpdate();
      showMessage('Project deleted');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Projects</h2>
          <p className="text-zinc-500 mt-2">Showcase your best work samples.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-sm text-sm font-medium"
        >
          {showForm ? 'Cancel' : <><Plus size={18} /> Add Project</>}
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm space-y-6 overflow-hidden"
        >
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Project Title</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                value={newProject.title || ''}
                onChange={e => setNewProject({ ...newProject, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Completion Date</label>
              <input
                type="date"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                value={newProject.completion_date || ''}
                onChange={e => setNewProject({ ...newProject, completion_date: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Description</label>
            <textarea
              rows={3}
              required
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
              value={newProject.description || ''}
              onChange={e => setNewProject({ ...newProject, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Technologies (comma separated)</label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                value={newProject.technologies || ''}
                onChange={e => setNewProject({ ...newProject, technologies: e.target.value })}
                placeholder="React, Node.js, SQLite"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Project Link</label>
              <input
                type="url"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                value={newProject.link || ''}
                onChange={e => setNewProject({ ...newProject, link: e.target.value })}
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-md font-medium"
          >
            <Save size={18} />
            Save Project
          </button>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map(project => (
          <div key={project.id} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm group relative">
            <button
              onClick={() => handleDelete(project.id)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
            >
              <Trash2 size={18} />
            </button>
            <h3 className="text-lg font-bold">{project.title}</h3>
            <p className="text-xs text-zinc-400 mt-1">{project.completion_date}</p>
            <p className="text-sm text-zinc-600 mt-3 line-clamp-3">{project.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.technologies.split(',').map(tech => (
                <span key={tech} className="px-2 py-1 bg-zinc-100 text-zinc-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  {tech.trim()}
                </span>
              ))}
            </div>
            {project.link && (
              <a 
                href={project.link} 
                target="_blank" 
                rel="noreferrer" 
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline"
              >
                View Project <ExternalLink size={12} />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsList({ skills, userId, onUpdate, showMessage }: { skills: Skill[], userId: number, onUpdate: () => void, showMessage: (t: string) => void }) {
  const [newSkill, setNewSkill] = useState({ name: '', proficiency: 3, category: 'Technical' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newSkill, user_id: userId }),
      });
      setNewSkill({ name: '', proficiency: 3, category: 'Technical' });
      onUpdate();
      showMessage('Skill added');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`${API_BASE}/skills/${id}`, { method: 'DELETE' });
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Skills</h2>
        <p className="text-zinc-500 mt-2">Manage your expertise and proficiency levels.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Skill Name</label>
          <input
            type="text"
            required
            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
            value={newSkill.name || ''}
            onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
            placeholder="e.g. TypeScript"
          />
        </div>
        <div className="w-40 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Proficiency (1-5)</label>
          <input
            type="number"
            min="1"
            max="5"
            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
            value={newSkill.proficiency || 0}
            onChange={e => setNewSkill({ ...newSkill, proficiency: parseInt(e.target.value) || 0 })}
          />
        </div>
        <div className="w-48 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Category</label>
          <select
            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all bg-white"
            value={newSkill.category || ''}
            onChange={e => setNewSkill({ ...newSkill, category: e.target.value })}
          >
            <option value="Technical">Technical</option>
            <option value="Soft Skill">Soft Skill</option>
            <option value="Language">Language</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-md font-medium"
        >
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map(skill => (
          <div key={skill.id} className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm flex items-center justify-between group">
            <div>
              <p className="text-sm font-bold">{skill.name}</p>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={`h-1.5 w-4 rounded-full ${i <= skill.proficiency ? 'bg-zinc-900' : 'bg-zinc-100'}`}></div>
                ))}
              </div>
              <p className="text-[10px] text-zinc-400 uppercase font-bold mt-1 tracking-wider">{skill.category}</p>
            </div>
            <button
              onClick={() => handleDelete(skill.id)}
              className="p-2 text-zinc-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExperienceList({ experiences, userId, onUpdate, showMessage }: { experiences: Experience[], userId: number, onUpdate: () => void, showMessage: (t: string) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [newExp, setNewExp] = useState({
    job_title: '',
    organization: '',
    duration: '',
    responsibilities: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/experience`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newExp, user_id: userId }),
      });
      setNewExp({ job_title: '', organization: '', duration: '', responsibilities: '' });
      setShowForm(false);
      onUpdate();
      showMessage('Experience added');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`${API_BASE}/experience/${id}`, { method: 'DELETE' });
      onUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Work Experience</h2>
          <p className="text-zinc-500 mt-2">Your professional background and history.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-sm text-sm font-medium"
        >
          {showForm ? 'Cancel' : <><Plus size={18} /> Add Experience</>}
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm space-y-6 overflow-hidden"
        >
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Job Title</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                value={newExp.job_title || ''}
                onChange={e => setNewExp({ ...newExp, job_title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Organization</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                value={newExp.organization || ''}
                onChange={e => setNewExp({ ...newExp, organization: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Duration</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
              value={newExp.duration || ''}
              onChange={e => setNewExp({ ...newExp, duration: e.target.value })}
              placeholder="e.g. Jan 2022 - Present"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Responsibilities</label>
            <textarea
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
              value={newExp.responsibilities || ''}
              onChange={e => setNewExp({ ...newExp, responsibilities: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-md font-medium"
          >
            <Save size={18} />
            Save Experience
          </button>
        </motion.form>
      )}

      <div className="space-y-4">
        {experiences.map(exp => (
          <div key={exp.id} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex justify-between group">
            <div className="flex gap-6">
              <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-400">
                <Briefcase size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold">{exp.job_title}</h3>
                <p className="text-sm font-medium text-zinc-600">{exp.organization}</p>
                <p className="text-xs text-zinc-400 mt-1">{exp.duration}</p>
                <p className="text-sm text-zinc-500 mt-3 whitespace-pre-line">{exp.responsibilities}</p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(exp.id)}
              className="p-2 text-zinc-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 h-fit"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ThemeSelection({ user, themes, onUpdate, showMessage, projectsCount }: { user: User, themes: Theme[], onUpdate: () => void, showMessage: (t: string) => void, projectsCount: number }) {
  const [autoMode, setAutoMode] = useState(true);

  const selectTheme = async (themeId: number) => {
    try {
      await fetch(`${API_BASE}/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...user, theme_id: themeId }),
      });
      onUpdate();
      showMessage('Theme updated');
    } catch (err) {
      console.error(err);
    }
  };

  // Rule-based logic (Session 6)
  const getRecommendedThemeId = () => {
    if (user.role === 'Developer') return 2; // Tech Dark
    if (user.role === 'Designer') return 3; // Elegant Serif
    if (projectsCount > 5) return 2; // Grid layout for many projects
    return 1; // Modern Minimal
  };

  useEffect(() => {
    if (autoMode) {
      const recommended = getRecommendedThemeId();
      if (user.theme_id !== recommended) {
        selectTheme(recommended);
      }
    }
  }, [autoMode, user.role, projectsCount]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Themes & Templates</h2>
        <p className="text-zinc-500 mt-2">Choose a visual style for your portfolio.</p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 cursor-pointer ${autoMode ? 'bg-zinc-900' : 'bg-zinc-200'}`} onClick={() => setAutoMode(!autoMode)}>
            <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${autoMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </div>
          <div>
            <p className="text-sm font-bold">Rule-Based Auto Selection</p>
            <p className="text-xs text-zinc-500">Automatically pick a theme based on your role and content.</p>
          </div>
        </div>
        {autoMode && (
          <span className="px-3 py-1 bg-zinc-100 text-zinc-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Active: {themes.find(t => t.id === getRecommendedThemeId())?.name}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {themes.map(theme => {
          const config = JSON.parse(theme.config);
          const isSelected = user.theme_id === theme.id;
          return (
            <div 
              key={theme.id} 
              onClick={() => {
                setAutoMode(false);
                selectTheme(theme.id);
              }}
              className={`cursor-pointer rounded-2xl border-2 transition-all p-2 ${
                isSelected ? 'border-zinc-900 shadow-md' : 'border-transparent hover:border-zinc-200'
              }`}
            >
              <div className="aspect-video rounded-xl mb-4 overflow-hidden border border-zinc-100 flex flex-col" style={{ background: config.background }}>
                <div className="h-4 w-full border-b border-zinc-100 px-2 flex items-center gap-1">
                  <div className="w-1 h-1 rounded-full bg-zinc-200"></div>
                  <div className="w-1 h-1 rounded-full bg-zinc-200"></div>
                  <div className="w-1 h-1 rounded-full bg-zinc-200"></div>
                </div>
                <div className="flex-1 p-4 flex flex-col gap-2">
                  <div className="h-2 w-1/2 rounded-full" style={{ background: config.primary }}></div>
                  <div className="h-1 w-3/4 rounded-full" style={{ background: config.secondary }}></div>
                  <div className="mt-auto flex gap-1">
                    <div className="h-4 w-4 rounded-md" style={{ background: config.primary }}></div>
                    <div className="h-4 w-4 rounded-md" style={{ background: config.primary }}></div>
                    <div className="h-4 w-4 rounded-md" style={{ background: config.primary }}></div>
                  </div>
                </div>
              </div>
              <div className="px-2 pb-2">
                <p className="text-sm font-bold">{theme.name}</p>
                <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{config.font} • {config.layout}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PortfolioPreview({ user, projects, skills, experiences, themes }: { user: User, projects: Project[], skills: Skill[], experiences: Experience[], themes: Theme[] }) {
  const theme = themes.find(t => t.id === user.theme_id);
  const config = theme ? JSON.parse(theme.config) : { primary: '#141414', secondary: '#8E9299', background: '#FFFFFF', font: 'sans', layout: 'list' };

  const fontClass = config.font === 'serif' ? 'font-serif' : config.font === 'mono' ? 'font-mono' : 'font-sans';

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Live Preview</h2>
          <p className="text-zinc-500 mt-2">This is how your portfolio appears to visitors.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-medium hover:bg-zinc-50">Download PDF</button>
          <button className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-medium hover:bg-zinc-800">Publish URL</button>
        </div>
      </div>

      <div className={`w-full bg-white rounded-3xl border border-zinc-200 shadow-xl overflow-hidden min-h-[800px] ${fontClass}`} style={{ backgroundColor: config.background }}>
        {/* Preview Header */}
        <header className="p-12 border-b border-zinc-100">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-5xl font-bold tracking-tighter" style={{ color: config.primary }}>{user.name}</h1>
              <p className="text-xl mt-2 font-medium" style={{ color: config.secondary }}>{user.role}</p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-80">{user.bio}</p>
              {user.contact && (
                <div className="mt-6">
                  <a href={user.contact} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest" style={{ color: config.primary }}>
                    Connect <ExternalLink size={14} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Skills & Experience */}
          <div className="space-y-12">
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-6 opacity-50">Expertise</h3>
              <div className="space-y-4">
                {skills.map(skill => (
                  <div key={skill.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-bold">{skill.name}</span>
                      <span className="opacity-50">{skill.proficiency}/5</span>
                    </div>
                    <div className="h-1 w-full bg-zinc-100 rounded-full overflow-hidden">
                      <div className="h-full transition-all duration-1000" style={{ width: `${(skill.proficiency / 5) * 100}%`, backgroundColor: config.primary }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-6 opacity-50">Background</h3>
              <div className="space-y-8">
                {experiences.map(exp => (
                  <div key={exp.id} className="relative pl-6 border-l-2 border-zinc-100">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white" style={{ backgroundColor: config.primary }}></div>
                    <h4 className="font-bold">{exp.job_title}</h4>
                    <p className="text-sm opacity-70">{exp.organization}</p>
                    <p className="text-[10px] font-bold mt-1 opacity-40 uppercase tracking-wider">{exp.duration}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Projects */}
          <div className="lg:col-span-2 space-y-12">
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-6 opacity-50">Selected Work</h3>
              <div className={`grid gap-8 ${config.layout === 'grid' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {projects.map(project => (
                  <div key={project.id} className={`${config.layout === 'magazine' ? 'border-b border-zinc-100 pb-8' : 'bg-zinc-50 p-6 rounded-2xl'}`}>
                    <h4 className="text-xl font-bold" style={{ color: config.primary }}>{project.title}</h4>
                    <p className="text-xs font-bold opacity-30 mt-1 uppercase tracking-widest">{project.completion_date}</p>
                    <p className="mt-4 text-sm leading-relaxed opacity-70">{project.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.technologies.split(',').map(tech => (
                        <span key={tech} className="px-2 py-1 bg-white border border-zinc-200 rounded text-[9px] font-bold uppercase tracking-wider opacity-60">
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <footer className="p-12 border-t border-zinc-100 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-30">© {new Date().getFullYear()} {user.name} • Built with Portfolio Builder</p>
        </footer>
      </div>
    </div>
  );
}
