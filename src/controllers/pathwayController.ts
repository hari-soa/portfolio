import { Request, Response } from "express";
import { CreatePathwayDto, UpdatePathwayDto } from "../dtos/pathwayDto";
import { pathwayService } from "../services/pathwayService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const pathwayController = {
  createPathway: catchAsync(
    async (
      req: Request<unknown, unknown, CreatePathwayDto>,
      res: Response,
    ): Promise<void> => {
      const pathway = await pathwayService.create(req.body);
      res.status(201).json({
        status: "success",
        message: "Pathway created successfully",
        data: { pathway },
      });
    },
  ),

  updatePathway: catchAsync(
    async (
      req: Request<IdParams, unknown, UpdatePathwayDto>,
      res: Response,
    ): Promise<void> => {
      const pathway = await pathwayService.update(req.params.id, req.body);
      res.status(200).json({
        status: "success",
        message: "Pathway updated successfully",
        data: { pathway },
      });
    },
  ),

  deletePathway: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await pathwayService.delete(req.params.id);
      res.status(204).send();
    },
  ),
};
