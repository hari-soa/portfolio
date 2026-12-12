import { RequestHandler } from "express";
import { specController } from "../controllers/specController";
import { authController } from "../controllers/authController";
import { profileController } from "../controllers/profileController";
import { educationController } from "../controllers/educationController";
import { pathwayController } from "../controllers/pathwayController";
import { skillCategoryController } from "../controllers/skillCategoryController";
import { skillController } from "../controllers/skillController";
import { certificationController } from "../controllers/certificationController";
import { projectController } from "../controllers/projectController";
import { contactController } from "../controllers/contactController";
import { portfolioController } from "../controllers/portfolioController";

export const operationHandlers: Record<string, RequestHandler> = {
  ...specController,
  ...authController,
  ...profileController,
  ...portfolioController,
  ...educationController,
  ...pathwayController,
  ...skillCategoryController,
  ...skillController,
  ...certificationController,
  ...projectController,
  ...contactController,
};
