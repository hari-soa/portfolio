import { pool } from "../config/db";
import { CreateContactMessageDto } from "../dtos/contactDto";
import { ContactMessage } from "../models/contactMessageModel";

const MESSAGE_COLUMNS = `id, name, email, message, created_at AS "createdAt"`;

export const contactRepository = {
  create: async (dto: CreateContactMessageDto): Promise<ContactMessage> => {
    const { rows } = await pool.query<ContactMessage>(
      `INSERT INTO contact_messages (name, email, message)
       VALUES ($1, $2, $3)
       RETURNING ${MESSAGE_COLUMNS};`,
      [dto.name, dto.email, dto.message],
    );
    return rows[0];
  },

  markEmailSent: async (id: string): Promise<void> => {
    await pool.query(
      `UPDATE contact_messages SET email_sent = TRUE WHERE id = $1;`,
      [id],
    );
  },

  findAll: async (): Promise<ContactMessage[]> => {
    const { rows } = await pool.query<ContactMessage>(
      `SELECT ${MESSAGE_COLUMNS} FROM contact_messages ORDER BY created_at DESC;`,
    );
    return rows;
  },

  delete: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(
      `DELETE FROM contact_messages WHERE id = $1;`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  },
};
