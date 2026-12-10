import { Request, Response } from "express";
import { CreateEducationDto, UpdateEducationDto } from "../dtos/educationDto";
import { educationService } from "../services/educationService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const educationController = {
  createEducation: catchAsync(
    async (
      req: Request<unknown, unknown, CreateEducationDto>,
      res: Response,
    ): Promise<void> => {
      const education = await educationService.create(req.body);
      res.status(201).json({
        status: "success",
        message: "Education created successfully",
        data: { education },
      });
    },
  ),

  updateEducation: catchAsync(
    async (
      req: Request<IdParams, unknown, UpdateEducationDto>,
      res: Response,
    ): Promise<void> => {
      const education = await educationService.update(req.params.id, req.body);
      res.status(200).json({
        status: "success",
        message: "Education updated successfully",
        data: { education },
      });
    },
  ),

  deleteEducation: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await educationService.delete(req.params.id);
      res.status(204).send();
    },
  ),
};
