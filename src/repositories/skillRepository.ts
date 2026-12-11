import { pool } from "../config/db";
import {
  CreateSkillCategoryDto,
  CreateSkillDto,
  UpdateSkillCategoryDto,
  UpdateSkillDto,
} from "../dtos/skillDto";
import { Skill, SkillCategory } from "../models/skillModel";
import { buildUpdateStatement } from "../utils/sqlUpdate";

const DEFAULT_ICON = "code";

const CATEGORY_SELECT = `
  SELECT c.id, c.title, c.icon, c.position,
         COALESCE(
           json_agg(
             json_build_object(
               'id', s.id, 'categoryId', s.category_id, 'name', s.name,
               'level', s.level, 'position', s.position
             ) ORDER BY s.position ASC, s.created_at ASC
           ) FILTER (WHERE s.id IS NOT NULL),
           '[]'::json
         ) AS skills
  FROM skill_categories c
  LEFT JOIN skills s ON s.category_id = c.id
`;

const CATEGORY_GROUP_BY = `GROUP BY c.id`;

const SKILL_COLUMNS = `id, category_id AS "categoryId", name, level, position`;

const CATEGORY_COLUMN_MAPPING: Record<string, string> = {
  title: "title",
  icon: "icon",
  position: "position",
};

const SKILL_COLUMN_MAPPING: Record<string, string> = {
  name: "name",
  level: "level",
  position: "position",
};

export const skillRepository = {
  findAllCategories: async (): Promise<SkillCategory[]> => {
    const { rows } = await pool.query<SkillCategory>(
      `${CATEGORY_SELECT} ${CATEGORY_GROUP_BY} ORDER BY c.position ASC, c.created_at ASC;`,
    );
    return rows;
  },

  findCategoryById: async (id: string): Promise<SkillCategory | null> => {
    const { rows } = await pool.query<SkillCategory>(
      `${CATEGORY_SELECT} WHERE c.id = $1 ${CATEGORY_GROUP_BY};`,
      [id],
    );
    return rows[0] || null;
  },

  createCategory: async (dto: CreateSkillCategoryDto): Promise<string> => {
    const { rows } = await pool.query<{ id: string }>(
      `INSERT INTO skill_categories (title, icon, position)
       VALUES ($1, $2, COALESCE($3, (SELECT COALESCE(MAX(position), -1) + 1 FROM skill_categories)))
       RETURNING id;`,
      [dto.title, dto.icon ?? DEFAULT_ICON, dto.position ?? null],
    );
    return rows[0].id;
  },

  updateCategory: async (
    id: string,
    dto: UpdateSkillCategoryDto,
  ): Promise<boolean> => {
    const statement = buildUpdateStatement(CATEGORY_COLUMN_MAPPING, dto);
    if (!statement) {
      return (await skillRepository.findCategoryById(id)) !== null;
    }
    const { rowCount } = await pool.query(
      `UPDATE skill_categories SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1};`,
      [...statement.values, id],
    );
    return (rowCount ?? 0) > 0;
  },

  deleteCategory: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(
      `DELETE FROM skill_categories WHERE id = $1;`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  },

  findSkillById: async (id: string): Promise<Skill | null> => {
    const { rows } = await pool.query<Skill>(
      `SELECT ${SKILL_COLUMNS} FROM skills WHERE id = $1;`,
      [id],
    );
    return rows[0] || null;
  },

  createSkill: async (
    categoryId: string,
    dto: CreateSkillDto,
  ): Promise<Skill> => {
    const { rows } = await pool.query<Skill>(
      `INSERT INTO skills (category_id, name, level, position)
       VALUES ($1, $2, $3, COALESCE($4, (SELECT COALESCE(MAX(position), -1) + 1 FROM skills WHERE category_id = $1)))
       RETURNING ${SKILL_COLUMNS};`,
      [categoryId, dto.name, dto.level ?? "", dto.position ?? null],
    );
    return rows[0];
  },

  updateSkill: async (id: string, dto: UpdateSkillDto): Promise<Skill | null> => {
    const statement = buildUpdateStatement(SKILL_COLUMN_MAPPING, dto);
    if (!statement) {
      return skillRepository.findSkillById(id);
    }
    const { rows } = await pool.query<Skill>(
      `UPDATE skills SET ${statement.setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${statement.values.length + 1}
       RETURNING ${SKILL_COLUMNS};`,
      [...statement.values, id],
    );
    return rows[0] || null;
  },

  deleteSkill: async (id: string): Promise<boolean> => {
    const { rowCount } = await pool.query(`DELETE FROM skills WHERE id = $1;`, [
      id,
    ]);
    return (rowCount ?? 0) > 0;
  },
};
