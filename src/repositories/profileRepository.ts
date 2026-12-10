import { pool } from "../config/db";
import { Profile } from "../models/profileModel";
import { UpdateProfileDto } from "../dtos/profileDto";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const PROFILE_COLUMNS = `
  full_name AS "fullName", role, tagline, bio, approach, interests, portrait,
  email, github_url AS "githubUrl", linkedin_url AS "linkedinUrl", location
`;

const PROFILE_COLUMN_MAPPING: Record<string, string> = {
  fullName: "full_name",
  role: "role",
  tagline: "tagline",
  bio: "bio",
  approach: "approach",
  interests: "interests",
  portrait: "portrait",
  email: "email",
  githubUrl: "github_url",
  linkedinUrl: "linkedin_url",
  location: "location",
};

export const profileRepository = {
  find: async (): Promise<Profile | null> => {
    const { rows } = await pool.query<Profile>(
      `SELECT ${PROFILE_COLUMNS} FROM profiles LIMIT 1;`,
    );
    return rows[0] || null;
  },

  update: async (
    ownerId: string,
    dto: UpdateProfileDto,
  ): Promise<Profile | null> => {
    const statement = buildUpdateStatement(PROFILE_COLUMN_MAPPING, dto);

    if (!statement) {
      const { rows } = await pool.query<Profile>(
        `SELECT ${PROFILE_COLUMNS} FROM profiles WHERE owner_id = $1;`,
        [ownerId],
      );
      return rows[0] || null;
    }

    const { rows } = await pool.query<Profile>(
      `UPDATE profiles SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE owner_id = $${statement.values.length + 1}
       RETURNING ${PROFILE_COLUMNS};`,
      [...statement.values, ownerId],
    );
    return rows[0] || null;
  },
};
