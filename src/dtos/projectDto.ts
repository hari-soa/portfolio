import { ProjectStatus } from "../models/projectModel";

export interface CreateProjectDto {
  title: string;
  status?: ProjectStatus;
  period?: string;
  role?: string;
  shortSummary?: string;
  fullDescription?: string;
  tags?: string[];
  repoUrl?: string;
  demoUrl?: string;
  screenshot?: string | null;
  position?: number;
}

export interface UpdateProjectDto {
  title?: string;
  status?: ProjectStatus;
  period?: string;
  role?: string;
  shortSummary?: string;
  fullDescription?: string;
  tags?: string[];
  repoUrl?: string;
  demoUrl?: string;
  screenshot?: string | null;
  position?: number;
}
