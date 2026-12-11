import { Request, Response } from "express";
import {
  CreateCertificationDto,
  UpdateCertificationDto,
} from "../dtos/certificationDto";
import { certificationService } from "../services/certificationService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const certificationController = {
  createCertification: catchAsync(
    async (
      req: Request<unknown, unknown, CreateCertificationDto>,
      res: Response,
    ): Promise<void> => {
      const certification = await certificationService.create(req.body);
      res.status(201).json({
        status: "success",
        message: "Certification created successfully",
        data: { certification },
      });
    },
  ),

  updateCertification: catchAsync(
    async (
      req: Request<IdParams, unknown, UpdateCertificationDto>,
      res: Response,
    ): Promise<void> => {
      const certification = await certificationService.update(
        req.params.id,
        req.body,
      );
      res.status(200).json({
        status: "success",
        message: "Certification updated successfully",
        data: { certification },
      });
    },
  ),

  deleteCertification: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await certificationService.delete(req.params.id);
      res.status(204).send();
    },
  ),
};
