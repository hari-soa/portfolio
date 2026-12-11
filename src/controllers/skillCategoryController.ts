import { Request, Response } from "express";
import {
  CreateSkillCategoryDto,
  UpdateSkillCategoryDto,
} from "../dtos/skillDto";
import { skillService } from "../services/skillService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const skillCategoryController = {
  createSkillCategory: catchAsync(
    async (
      req: Request<unknown, unknown, CreateSkillCategoryDto>,
      res: Response,
    ): Promise<void> => {
      const skillCategory = await skillService.createCategory(req.body);
      res.status(201).json({
        status: "success",
        message: "Skill category created successfully",
        data: { skillCategory },
      });
    },
  ),

  updateSkillCategory: catchAsync(
    async (
      req: Request<IdParams, unknown, UpdateSkillCategoryDto>,
      res: Response,
    ): Promise<void> => {
      const skillCategory = await skillService.updateCategory(
        req.params.id,
        req.body,
      );
      res.status(200).json({
        status: "success",
        message: "Skill category updated successfully",
        data: { skillCategory },
      });
    },
  ),

  deleteSkillCategory: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await skillService.deleteCategory(req.params.id);
      res.status(204).send();
    },
  ),
};
