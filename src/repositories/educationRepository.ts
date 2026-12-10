import { pool } from "../config/db";
import { CreateEducationDto, UpdateEducationDto } from "../dtos/educationDto";
import { Education } from "../models/educationModel";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const EDUCATION_COLUMNS = `id, period, degree, institution, milestone, position`;

const EDUCATION_COLUMN_MAPPING: Record<string, string> = {
  period: "period",
  degree: "degree",
  institution: "institution",
  milestone: "milestone",
  position: "position",
};

export const educationRepository = {
  findAll: async (): Promise<Education[]> => {
    const { rows } = await pool.query<Education>(
      `SELECT ${EDUCATION_COLUMNS} FROM education ORDER BY position ASC, created_at ASC;`,
    );
    return rows;
  },

  findById: async (id: string): Promise<Education | null> => {
    const { rows } = await pool.query<Education>(
      `SELECT ${EDUCATION_COLUMNS} FROM education WHERE id = $1;`,
      [id],
    );
    return rows[0] || null;
  },

  create: async (dto: CreateEducationDto): Promise<Education> => {
    const { rows } = await pool.query<Education>(
      `INSERT INTO education (period, degree, institution, milestone, position)
       VALUES ($1, $2, $3, $4, COALESCE($5, (SELECT COALESCE(MAX(position), -1) + 1 FROM education)))
       RETURNING ${EDUCATION_COLUMNS};`,
      [
        dto.period ?? "",
        dto.degree,
        dto.institution,
        dto.milestone ?? "",
        dto.position ?? null,
      ],
    );
    return rows[0];
  },

  update: async (id: string, dto: UpdateEducationDto): Promise<Education | null> => {
    const statement = buildUpdateStatement(EDUCATION_COLUMN_MAPPING, dto);
    if (!statement) {
      return educationRepository.findById(id);
    }
    const { rows } = await pool.query<Education>(
      `UPDATE education SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1}
       RETURNING ${EDUCATION_COLUMNS};`,
      [...statement.values, id],
    );
    return rows[0] || null;
  },

  delete: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(`DELETE FROM education WHERE id = $1;`, [id]);
    return (rowCount ?? 0) > 0;
  },
};
