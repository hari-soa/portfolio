import { profileRepository } from "../repositories/profileRepository";
import { UpdateProfileDto } from "../dtos/profileDto";
import { Profile } from "../models/profileModel";
import { AppError } from "../utils/AppError";
import {
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  normalizeOptionalDataUrl,
} from "../utils/dataUrl";

const EMPTY_PROFILE: Profile = {
  fullName: "",
  role: "",
  tagline: "",
  bio: "",
  approach: "",
  interests: [],
  portrait: null,
  email: "",
  githubUrl: "",
  linkedinUrl: "",
  location: "",
};

const trimTexts = (dto: UpdateProfileDto): UpdateProfileDto => ({
  ...dto,
  ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
  ...(dto.role !== undefined ? { role: dto.role.trim() } : {}),
  ...(dto.interests !== undefined
    ? {
        interests: dto.interests
          .map((interest) => interest.trim())
          .filter((interest) => interest !== ""),
      }
    : {}),
});

export const profileService = {
  getProfile: async (): Promise<Profile> =>
    (await profileRepository.find()) ?? EMPTY_PROFILE,

  updateProfile: async (
    ownerId: string,
    dto: UpdateProfileDto,
  ): Promise<Profile> => {
    const portrait = normalizeOptionalDataUrl(
      dto.portrait,
      IMAGE_MIME_TYPES,
      MAX_IMAGE_BYTES,
      "The portrait",
    );
    const changes = trimTexts({
      ...dto,
      ...(portrait !== undefined ? { portrait } : {}),
    });

    const profile = await profileRepository.update(ownerId, changes);
    if (!profile) {
      throw new AppError("Profile not found", 404);
    }
    return profile;
  },
};
