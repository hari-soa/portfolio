import { Response } from "express";
import { UpdateProfileDto } from "../dtos/profileDto";
import { profileService } from "../services/profileService";
import { AuthenticatedRequest } from "../middlewares/authMiddleware";
import { catchAsync } from "../utils/catchAsync";

export const profileController = {
  updateProfile: catchAsync(
    async (
      req: AuthenticatedRequest<unknown, UpdateProfileDto>,
      res: Response,
    ): Promise<void> => {
      const profile = await profileService.updateProfile(
        req.owner!.ownerId,
        req.body,
      );
      res.status(200).json({
        status: "success",
        message: "Profile updated successfully",
        data: { profile },
      });
    },
  ),
};
