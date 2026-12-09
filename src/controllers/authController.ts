import { Request, Response } from "express";
import { LoginDto, UpdateCredentialsDto } from "../dtos/authDto";
import { authService } from "../services/authService";
import { AuthenticatedRequest } from "../middlewares/authMiddleware";
import { catchAsync } from "../utils/catchAsync";

export const authController = {
  login: catchAsync(
    async (
      req: Request<unknown, unknown, LoginDto>,
      res: Response,
    ): Promise<void> => {
      const result = await authService.login(req.body);
      res.status(200).json({
        status: "success",
        message: "Login successful",
        data: result,
      });
    },
  ),

  getAuthenticatedOwner: catchAsync(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const owner = await authService.getOwner(req.owner!.ownerId);
      res.status(200).json({ status: "success", data: { owner } });
    },
  ),

  updateOwnerCredentials: catchAsync(
    async (
      req: AuthenticatedRequest<unknown, UpdateCredentialsDto>,
      res: Response,
    ): Promise<void> => {
      const result = await authService.updateCredentials(
        req.owner!.ownerId,
        req.body,
      );
      res.status(200).json({
        status: "success",
        message: "Credentials updated successfully",
        data: result,
      });
    },
  ),
};
