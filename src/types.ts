export interface User {
  id: number;
  name: string;
  email: string;
  bio: string;
  profile_picture: string;
  contact: string;
  role: string;
  theme_id: number;
}

export interface Project {
  id: number;
  user_id: number;
  title: string;
  description: string;
  technologies: string;
  link: string;
  completion_date: string;
}

export interface Skill {
  id: number;
  user_id: number;
  name: string;
  proficiency: number;
  category: string;
}

export interface Experience {
  id: number;
  user_id: number;
  job_title: string;
  organization: string;
  duration: string;
  responsibilities: string;
}

export interface Theme {
  id: number;
  name: string;
  config: string; // JSON string
}

export interface ThemeConfig {
  primary: string;
  secondary: string;
  background: string;
  font: 'sans' | 'mono' | 'serif';
  layout: 'list' | 'grid' | 'magazine';
}
