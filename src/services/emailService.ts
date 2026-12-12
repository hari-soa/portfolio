import { CreateContactMessageDto } from "../dtos/contactDto";
import { ownerRepository } from "../repositories/ownerRepository";

const DEFAULT_API_URL = "https://api.resend.com/emails";
const DEFAULT_SENDER = "Portfolio <onboarding@resend.dev>";
const REQUEST_TIMEOUT_MS = 10000;

const resolveRecipient = async (): Promise<string | null> => {
  if (process.env.CONTACT_RECIPIENT_EMAIL) {
    return process.env.CONTACT_RECIPIENT_EMAIL;
  }
  const ownerEmail = process.env.OWNER_EMAIL;
  return ownerEmail ?? (await ownerRepository.findFirstEmail());
};

export const emailService = {
  sendContactEmail: async (
    message: CreateContactMessageDto,
  ): Promise<boolean> => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.warn("RESEND_API_KEY is not defined, the email was not sent");
      return false;
    }

    const recipient = await resolveRecipient();
    if (!recipient) {
      console.warn("No recipient available, the email was not sent");
      return false;
    }

    try {
      const response = await fetch(process.env.RESEND_API_URL || DEFAULT_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || DEFAULT_SENDER,
          to: [recipient],
          reply_to: message.email,
          subject: `Portfolio contact from ${message.name}`,
          text: `${message.message}\n\n${message.name} <${message.email}>`,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!response.ok) {
        console.error(`Email provider answered with status ${response.status}`);
      }
      return response.ok;
    } catch (error) {
      console.error("Failed to send the contact email:", error);
      return false;
    }
  },
};
