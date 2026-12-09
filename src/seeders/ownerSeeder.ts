import bcrypt from "bcrypt";
import { ownerRepository } from "../repositories/ownerRepository";

const PASSWORD_SALT_ROUNDS = 10;

export const seedOwner = async (): Promise<void> => {
  if (await ownerRepository.exists()) {
    return;
  }

  const email = process.env.OWNER_EMAIL;
  const password = process.env.OWNER_PASSWORD;
  if (!email || !password) {
    throw new Error(
      "OWNER_EMAIL and OWNER_PASSWORD are required to create the owner account",
    );
  }

  await ownerRepository.createWithProfile(
    email.trim().toLowerCase(),
    await bcrypt.hash(password, PASSWORD_SALT_ROUNDS),
  );
  console.log("Owner account created from the environment variables");
};
