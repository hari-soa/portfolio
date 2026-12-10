import { pool } from "../config/db";
import { CreatePathwayDto, UpdatePathwayDto } from "../dtos/pathwayDto";
import { Pathway } from "../models/pathwayModel";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const PATHWAY_COLUMNS = `id, title, period, description, position`;

const PATHWAY_COLUMN_MAPPING: Record<string, string> = {
  title: "title",
  period: "period",
  description: "description",
  position: "position",
};

export const pathwayRepository = {
  findAll: async (): Promise<Pathway[]> => {
    const { rows } = await pool.query<Pathway>(
      `SELECT ${PATHWAY_COLUMNS} FROM pathways ORDER BY position ASC, created_at ASC;`,
    );
    return rows;
  },

  findById: async (id: string): Promise<Pathway | null> => {
    const { rows } = await pool.query<Pathway>(
      `SELECT ${PATHWAY_COLUMNS} FROM pathways WHERE id = $1;`,
      [id],
    );
    return rows[0] || null;
  },

  create: async (dto: CreatePathwayDto): Promise<Pathway> => {
    const { rows } = await pool.query<Pathway>(
      `INSERT INTO pathways (title, period, description, position)
       VALUES ($1, $2, $3, COALESCE($4, (SELECT COALESCE(MAX(position), -1) + 1 FROM pathways)))
       RETURNING ${PATHWAY_COLUMNS};`,
      [
        dto.title,
        dto.period ?? "",
        dto.description ?? "",
        dto.position ?? null,
      ],
    );
    return rows[0];
  },

  update: async (id: string, dto: UpdatePathwayDto): Promise<Pathway | null> => {
    const statement = buildUpdateStatement(PATHWAY_COLUMN_MAPPING, dto);
    if (!statement) {
      return pathwayRepository.findById(id);
    }
    const { rows } = await pool.query<Pathway>(
      `UPDATE pathways SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1}
       RETURNING ${PATHWAY_COLUMNS};`,
      [...statement.values, id],
    );
    return rows[0] || null;
  },

  delete: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(`DELETE FROM pathways WHERE id = $1;`, [id]);
    return (rowCount ?? 0) > 0;
  },
};
