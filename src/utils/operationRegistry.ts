import { RequestHandler } from "express";
import { specController } from "../controllers/specController";
import { authController } from "../controllers/authController";
import { profileController } from "../controllers/profileController";
import { portfolioController } from "../controllers/portfolioController";

export const operationHandlers: Record<string, RequestHandler> = {
  ...specController,
  ...authController,
  ...profileController,
  ...portfolioController,
};
