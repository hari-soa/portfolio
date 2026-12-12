import { contactRepository } from "../repositories/contactRepository";
import { CreateContactMessageDto } from "../dtos/contactDto";
import { AppError } from "../utils/AppError";
import { emailService } from "./emailService";

export const contactService = {
  createMessage: async (dto: CreateContactMessageDto) => {
    const cleaned = {
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      message: dto.message.trim(),
    };
    const saved = await contactRepository.create(cleaned);

    if (await emailService.sendContactEmail(cleaned)) {
      await contactRepository.markEmailSent(saved.id);
    }
    return saved;
  },

  getAllMessages: () => contactRepository.findAll(),

  deleteMessage: async (id: string): Promise<void> => {
    const deleted = await contactRepository.delete(id);
    if (!deleted) {
      throw new AppError("Message not found", 404);
    }
  },
};
