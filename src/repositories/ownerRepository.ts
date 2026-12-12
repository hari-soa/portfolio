import { pool } from "../config/db";
import { OwnerCredentials } from "../models/ownerModel";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const OWNER_COLUMNS = `id, email, password, created_at AS "createdAt"`;

const OWNER_COLUMN_MAPPING: Record<string, string> = {
  email: "email",
  password: "password",
};

export interface CredentialsChanges {
  email?: string;
  password?: string;
}

export const ownerRepository = {
  exists: async (): Promise<boolean> => {
    const { rows } = await pool.query(`SELECT 1 FROM owners LIMIT 1;`);
    return rows.length > 0;
  },

  findFirstEmail: async (): Promise<string | null> => {
    const { rows } = await pool.query<{ email: string }>(
      `SELECT email FROM owners ORDER BY created_at ASC LIMIT 1;`,
    );
    return rows[0]?.email ?? null;
  },

  findByEmail: async (email: string): Promise<OwnerCredentials | null> => {
    const { rows } = await pool.query<OwnerCredentials>(
      `SELECT ${OWNER_COLUMNS} FROM owners WHERE LOWER(email) = LOWER($1) LIMIT 1;`,
      [email],
    );
    return rows[0] || null;
  },

  findById: async (id: string): Promise<OwnerCredentials | null> => {
    const { rows } = await pool.query<OwnerCredentials>(
      `SELECT ${OWNER_COLUMNS} FROM owners WHERE id = $1 LIMIT 1;`,
      [id],
    );
    return rows[0] || null;
  },

  createWithProfile: async (
    email: string,
    hashedPassword: string,
  ): Promise<void> => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        `INSERT INTO owners (email, password) VALUES ($1, $2) RETURNING id;`,
        [email, hashedPassword],
      );
      await client.query(`INSERT INTO profiles (owner_id) VALUES ($1);`, [
        rows[0].id,
      ]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  updateCredentials: async (
    id: string,
    changes: CredentialsChanges,
  ): Promise<OwnerCredentials | null> => {
    const statement = buildUpdateStatement(OWNER_COLUMN_MAPPING, changes);
    if (!statement) {
      return ownerRepository.findById(id);
    }
    const { rows } = await pool.query<OwnerCredentials>(
      `UPDATE owners SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1}
       RETURNING ${OWNER_COLUMNS};`,
      [...statement.values, id],
    );
    return rows[0] || null;
  },
};
