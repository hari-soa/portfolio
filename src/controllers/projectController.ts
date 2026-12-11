import { Request, Response } from "express";
import { CreateProjectDto, UpdateProjectDto } from "../dtos/projectDto";
import { projectService } from "../services/projectService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const projectController = {
  createProject: catchAsync(
    async (
      req: Request<unknown, unknown, CreateProjectDto>,
      res: Response,
    ): Promise<void> => {
      const project = await projectService.create(req.body);
      res.status(201).json({
        status: "success",
        message: "Project created successfully",
        data: { project },
      });
    },
  ),

  updateProject: catchAsync(
    async (
      req: Request<IdParams, unknown, UpdateProjectDto>,
      res: Response,
    ): Promise<void> => {
      const project = await projectService.update(req.params.id, req.body);
      res.status(200).json({
        status: "success",
        message: "Project updated successfully",
        data: { project },
      });
    },
  ),

  deleteProject: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await projectService.delete(req.params.id);
      res.status(204).send();
    },
  ),
};
