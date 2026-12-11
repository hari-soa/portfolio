import { Request, Response } from "express";
import { CreateSkillDto, UpdateSkillDto } from "../dtos/skillDto";
import { skillService } from "../services/skillService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const skillController = {
  createSkill: catchAsync(
    async (
      req: Request<IdParams, unknown, CreateSkillDto>,
      res: Response,
    ): Promise<void> => {
      const skill = await skillService.createSkill(req.params.id, req.body);
      res.status(201).json({
        status: "success",
        message: "Skill created successfully",
        data: { skill },
      });
    },
  ),

  updateSkill: catchAsync(
    async (
      req: Request<IdParams, unknown, UpdateSkillDto>,
      res: Response,
    ): Promise<void> => {
      const skill = await skillService.updateSkill(req.params.id, req.body);
      res.status(200).json({
        status: "success",
        message: "Skill updated successfully",
        data: { skill },
      });
    },
  ),

  deleteSkill: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await skillService.deleteSkill(req.params.id);
      res.status(204).send();
    },
  ),
};
