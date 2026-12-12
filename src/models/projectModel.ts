export type ProjectStatus = "COMPLETED" | "IN_PROGRESS" | "UPCOMING";

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  period: string;
  role: string;
  shortSummary: string;
  fullDescription: string;
  tags: string[];
  repoUrl: string;
  demoUrl: string;
  screenshot: string | null;
  position: number;
}
