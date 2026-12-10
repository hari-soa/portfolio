import { pathwayRepository } from "../repositories/pathwayRepository";
import { CreatePathwayDto, UpdatePathwayDto } from "../dtos/pathwayDto";
import { AppError } from "../utils/AppError";

const trimTexts = <TDto extends CreatePathwayDto | UpdatePathwayDto>(dto: TDto): TDto => ({
  ...dto,
  ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
});

export const pathwayService = {
  getAll: () => pathwayRepository.findAll(),

  create: (dto: CreatePathwayDto) => pathwayRepository.create(trimTexts(dto)),

  update: async (id: string, dto: UpdatePathwayDto) => {
    const updated = await pathwayRepository.update(id, trimTexts(dto));
    if (!updated) {
      throw new AppError("Pathway not found", 404);
    }
    return updated;
  },

  delete: async (id: string): Promise<void> => {
    const deleted = await pathwayRepository.delete(id);
    if (!deleted) {
      throw new AppError("Pathway not found", 404);
    }
  },
};
