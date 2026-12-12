import { Request, Response } from "express";
import { CreateContactMessageDto } from "../dtos/contactDto";
import { contactService } from "../services/contactService";
import { catchAsync } from "../utils/catchAsync";

type IdParams = { id: string };

export const contactController = {
  createContactMessage: catchAsync(
    async (
      req: Request<unknown, unknown, CreateContactMessageDto>,
      res: Response,
    ): Promise<void> => {
      const contactMessage = await contactService.createMessage(req.body);
      res.status(201).json({
        status: "success",
        message: "Your message has been received",
        data: { contactMessage },
      });
    },
  ),

  listContactMessages: catchAsync(
    async (_req: Request, res: Response): Promise<void> => {
      const messages = await contactService.getAllMessages();
      res.status(200).json({
        status: "success",
        results: messages.length,
        data: { messages },
      });
    },
  ),

  deleteContactMessage: catchAsync(
    async (req: Request<IdParams>, res: Response): Promise<void> => {
      await contactService.deleteMessage(req.params.id);
      res.status(204).send();
    },
  ),
};
