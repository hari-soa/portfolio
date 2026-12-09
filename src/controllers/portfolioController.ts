import { Request, Response } from "express";
import { portfolioService } from "../services/portfolioService";
import { catchAsync } from "../utils/catchAsync";

export const portfolioController = {
  getPortfolio: catchAsync(
    async (_req: Request, res: Response): Promise<void> => {
      const portfolio = await portfolioService.getPortfolio();
      res.status(200).json({ status: "success", data: { portfolio } });
    },
  ),
};
