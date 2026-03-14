export interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  demoUrl: string;
  imageUrl: string;
  stars: number;
  forks: number;
  languages: string[];
  languageStats?: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
}

export interface GitHubApiError {
  status: number;
  message: string;
}
