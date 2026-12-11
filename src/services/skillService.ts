import { skillRepository } from "../repositories/skillRepository";
import {
  CreateSkillCategoryDto,
  CreateSkillDto,
  UpdateSkillCategoryDto,
  UpdateSkillDto,
} from "../dtos/skillDto";
import { SkillCategory } from "../models/skillModel";
import { AppError } from "../utils/AppError";

const CATEGORY_NOT_FOUND = "Skill category not found";

const trimTitle = <TDto extends { title?: string }>(dto: TDto): TDto => ({
  ...dto,
  ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
});

const trimName = <TDto extends { name?: string; level?: string }>(
  dto: TDto,
): TDto => ({
  ...dto,
  ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
  ...(dto.level !== undefined ? { level: dto.level.trim() } : {}),
});

const findCategoryOrThrow = async (id: string): Promise<SkillCategory> => {
  const category = await skillRepository.findCategoryById(id);
  if (!category) {
    throw new AppError(CATEGORY_NOT_FOUND, 404);
  }
  return category;
};

export const skillService = {
  getAllCategories: () => skillRepository.findAllCategories(),

  createCategory: async (dto: CreateSkillCategoryDto) =>
    findCategoryOrThrow(await skillRepository.createCategory(trimTitle(dto))),

  updateCategory: async (id: string, dto: UpdateSkillCategoryDto) => {
    const updated = await skillRepository.updateCategory(id, trimTitle(dto));
    if (!updated) {
      throw new AppError(CATEGORY_NOT_FOUND, 404);
    }
    return findCategoryOrThrow(id);
  },

  deleteCategory: async (id: string): Promise<void> => {
    const deleted = await skillRepository.deleteCategory(id);
    if (!deleted) {
      throw new AppError(CATEGORY_NOT_FOUND, 404);
    }
  },

  createSkill: async (categoryId: string, dto: CreateSkillDto) => {
    await findCategoryOrThrow(categoryId);
    return skillRepository.createSkill(categoryId, trimName(dto));
  },

  updateSkill: async (id: string, dto: UpdateSkillDto) => {
    const updated = await skillRepository.updateSkill(id, trimName(dto));
    if (!updated) {
      throw new AppError("Skill not found", 404);
    }
    return updated;
  },

  deleteSkill: async (id: string): Promise<void> => {
    const deleted = await skillRepository.deleteSkill(id);
    if (!deleted) {
      throw new AppError("Skill not found", 404);
    }
  },
};
