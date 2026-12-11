import { projectRepository } from "../repositories/projectRepository";
import { CreateProjectDto, UpdateProjectDto } from "../dtos/projectDto";
import { AppError } from "../utils/AppError";
import {
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  normalizeOptionalDataUrl,
} from "../utils/dataUrl";

const NOT_FOUND_MESSAGE = "Project not found";

const cleanTags = (tags: string[]): string[] => [
  ...new Set(tags.map((tag) => tag.trim()).filter((tag) => tag !== "")),
];

const prepare = <TDto extends CreateProjectDto | UpdateProjectDto>(
  dto: TDto,
): TDto => {
  const screenshot = normalizeOptionalDataUrl(
    dto.screenshot,
    IMAGE_MIME_TYPES,
    MAX_IMAGE_BYTES,
    "The screenshot",
  );

  return {
    ...dto,
    ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
    ...(dto.tags !== undefined ? { tags: cleanTags(dto.tags) } : {}),
    ...(screenshot !== undefined ? { screenshot } : {}),
  };
};

export const projectService = {
  getAll: () => projectRepository.findAll(),

  create: (dto: CreateProjectDto) => projectRepository.create(prepare(dto)),

  update: async (id: string, dto: UpdateProjectDto) => {
    const updated = await projectRepository.update(id, prepare(dto));
    if (!updated) {
      throw new AppError(NOT_FOUND_MESSAGE, 404);
    }
    return updated;
  },

  delete: async (id: string): Promise<void> => {
    const deleted = await projectRepository.delete(id);
    if (!deleted) {
      throw new AppError(NOT_FOUND_MESSAGE, 404);
    }
  },
};
