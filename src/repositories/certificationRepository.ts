import { pool } from "../config/db";
import {
  CreateCertificationDto,
  UpdateCertificationDto,
} from "../dtos/certificationDto";
import { Certification } from "../models/certificationModel";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const CERTIFICATION_COLUMNS = `
  id, title, issuer, issued_date AS "issuedDate", credential_id AS "credentialId",
  pdf_name AS "pdfName", pdf_data AS "pdfData", position
`;

const CERTIFICATION_COLUMN_MAPPING: Record<string, string> = {
  title: "title",
  issuer: "issuer",
  issuedDate: "issued_date",
  credentialId: "credential_id",
  pdfName: "pdf_name",
  pdfData: "pdf_data",
  position: "position",
};

export const certificationRepository = {
  findAll: async (): Promise<Certification[]> => {
    const { rows } = await pool.query<Certification>(
      `SELECT ${CERTIFICATION_COLUMNS} FROM certifications ORDER BY position ASC, created_at ASC;`,
    );
    return rows;
  },

  findById: async (id: string): Promise<Certification | null> => {
    const { rows } = await pool.query<Certification>(
      `SELECT ${CERTIFICATION_COLUMNS} FROM certifications WHERE id = $1;`,
      [id],
    );
    return rows[0] || null;
  },

  create: async (dto: CreateCertificationDto): Promise<Certification> => {
    const { rows } = await pool.query<Certification>(
      `INSERT INTO certifications (title, issuer, issued_date, credential_id, pdf_name, pdf_data, position)
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, (SELECT COALESCE(MAX(position), -1) + 1 FROM certifications)))
       RETURNING ${CERTIFICATION_COLUMNS};`,
      [
        dto.title,
        dto.issuer ?? "",
        dto.issuedDate ?? "",
        dto.credentialId ?? "",
        dto.pdfName ?? null,
        dto.pdfData ?? null,
        dto.position ?? null,
      ],
    );
    return rows[0];
  },

  update: async (
    id: string,
    dto: UpdateCertificationDto,
  ): Promise<Certification | null> => {
    const statement = buildUpdateStatement(CERTIFICATION_COLUMN_MAPPING, dto);
    if (!statement) {
      return certificationRepository.findById(id);
    }
    const { rows } = await pool.query<Certification>(
      `UPDATE certifications SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1}
       RETURNING ${CERTIFICATION_COLUMNS};`,
      [...statement.values, id],
    );
    return rows[0] || null;
  },

  delete: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(
      `DELETE FROM certifications WHERE id = $1;`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  },
};
