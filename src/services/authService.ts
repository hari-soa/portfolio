import bcrypt from "bcrypt";
import { ownerRepository } from "../repositories/ownerRepository";
import { LoginDto, UpdateCredentialsDto } from "../dtos/authDto";
import { Owner, OwnerCredentials } from "../models/ownerModel";
import { generateToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

const PASSWORD_SALT_ROUNDS = 10;

export const OWNER_ROLE = "OWNER";

export interface AuthResult {
  token: string;
  owner: Owner;
}

const toOwner = ({ id, email, createdAt }: OwnerCredentials): Owner => ({
  id,
  email,
  createdAt,
});

const toAuthResult = (credentials: OwnerCredentials): AuthResult => ({
  token: generateToken({
    ownerId: credentials.id,
    role: OWNER_ROLE,
    email: credentials.email,
  }),
  owner: toOwner(credentials),
});

const findOwnerOrThrow = async (id: string): Promise<OwnerCredentials> => {
  const owner = await ownerRepository.findById(id);
  if (!owner) {
    throw new AppError("Owner not found", 404);
  }
  return owner;
};

const assertEmailIsFree = async (
  email: string,
  currentOwnerId: string,
): Promise<void> => {
  const ownerWithEmail = await ownerRepository.findByEmail(email);
  if (ownerWithEmail && ownerWithEmail.id !== currentOwnerId) {
    throw new AppError("An account with this email already exists", 400);
  }
};

export const authService = {
  login: async (dto: LoginDto): Promise<AuthResult> => {
    const credentials = await ownerRepository.findByEmail(dto.email);

    if (
      !credentials ||
      !(await bcrypt.compare(dto.password, credentials.password))
    ) {
      throw new AppError("Invalid email or password", 401);
    }
    return toAuthResult(credentials);
  },

  getOwner: async (ownerId: string): Promise<Owner> =>
    toOwner(await findOwnerOrThrow(ownerId)),

  updateCredentials: async (
    ownerId: string,
    dto: UpdateCredentialsDto,
  ): Promise<AuthResult> => {
    if (dto.email === undefined && dto.newPassword === undefined) {
      throw new AppError("An email or a new password is required", 400);
    }

    const credentials = await findOwnerOrThrow(ownerId);
    if (!(await bcrypt.compare(dto.currentPassword, credentials.password))) {
      throw new AppError("The current password is incorrect", 403);
    }

    const email = dto.email?.trim().toLowerCase();
    if (email) {
      await assertEmailIsFree(email, ownerId);
    }

    const updated = await ownerRepository.updateCredentials(ownerId, {
      email,
      password: dto.newPassword
        ? await bcrypt.hash(dto.newPassword, PASSWORD_SALT_ROUNDS)
        : undefined,
    });
    return toAuthResult(updated as OwnerCredentials);
  },
};
