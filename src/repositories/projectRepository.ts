import { pool } from "../config/db";
import { CreateProjectDto, UpdateProjectDto } from "../dtos/projectDto";
import { Project } from "../models/projectModel";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const DEFAULT_STATUS = "IN_PROGRESS";

const PROJECT_COLUMNS = `
  id, title, status, period, role, short_summary AS "shortSummary",
  full_description AS "fullDescription", tags, repo_url AS "repoUrl",
  demo_url AS "demoUrl", screenshot, position
`;

const PROJECT_COLUMN_MAPPING: Record<string, string> = {
  title: "title",
  status: "status",
  period: "period",
  role: "role",
  shortSummary: "short_summary",
  fullDescription: "full_description",
  tags: "tags",
  repoUrl: "repo_url",
  demoUrl: "demo_url",
  screenshot: "screenshot",
  position: "position",
};

export const projectRepository = {
  findAll: async (): Promise<Project[]> => {
    const { rows } = await pool.query<Project>(
      `SELECT ${PROJECT_COLUMNS} FROM projects ORDER BY position ASC, created_at ASC;`,
    );
    return rows;
  },

  findById: async (id: string): Promise<Project | null> => {
    const { rows } = await pool.query<Project>(
      `SELECT ${PROJECT_COLUMNS} FROM projects WHERE id = $1;`,
      [id],
    );
    return rows[0] || null;
  },

  create: async (dto: CreateProjectDto): Promise<Project> => {
    const { rows } = await pool.query<Project>(
      `INSERT INTO projects (title, status, period, role, short_summary, full_description, tags, repo_url, demo_url, screenshot, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, COALESCE($11, (SELECT COALESCE(MAX(position), -1) + 1 FROM projects)))
       RETURNING ${PROJECT_COLUMNS};`,
      [
        dto.title,
        dto.status ?? DEFAULT_STATUS,
        dto.period ?? "",
        dto.role ?? "",
        dto.shortSummary ?? "",
        dto.fullDescription ?? "",
        dto.tags ?? [],
        dto.repoUrl ?? "",
        dto.demoUrl ?? "",
        dto.screenshot ?? null,
        dto.position ?? null,
      ],
    );
    return rows[0];
  },

  update: async (id: string, dto: UpdateProjectDto): Promise<Project | null> => {
    const statement = buildUpdateStatement(PROJECT_COLUMN_MAPPING, dto);
    if (!statement) {
      return projectRepository.findById(id);
    }
    const { rows } = await pool.query<Project>(
      `UPDATE projects SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1}
       RETURNING ${PROJECT_COLUMNS};`,
      [...statement.values, id],
    );
    return rows[0] || null;
  },

  delete: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(
      `DELETE FROM projects WHERE id = $1;`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  },
};
