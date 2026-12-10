import { educationRepository } from "../repositories/educationRepository";
import { CreateEducationDto, UpdateEducationDto } from "../dtos/educationDto";
import { AppError } from "../utils/AppError";

const trimTexts = <TDto extends CreateEducationDto | UpdateEducationDto>(dto: TDto): TDto => ({
  ...dto,
  ...(dto.degree !== undefined ? { degree: dto.degree.trim() } : {}),
  ...(dto.institution !== undefined ? { institution: dto.institution.trim() } : {}),
});

export const educationService = {
  getAll: () => educationRepository.findAll(),

  create: (dto: CreateEducationDto) => educationRepository.create(trimTexts(dto)),

  update: async (id: string, dto: UpdateEducationDto) => {
    const updated = await educationRepository.update(id, trimTexts(dto));
    if (!updated) {
      throw new AppError("Education not found", 404);
    }
    return updated;
  },

  delete: async (id: string): Promise<void> => {
    const deleted = await educationRepository.delete(id);
    if (!deleted) {
      throw new AppError("Education not found", 404);
    }
  },
};
