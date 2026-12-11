import { certificationRepository } from "../repositories/certificationRepository";
import {
  CreateCertificationDto,
  UpdateCertificationDto,
} from "../dtos/certificationDto";
import { AppError } from "../utils/AppError";
import {
  MAX_PDF_BYTES,
  PDF_MIME_TYPES,
  normalizeOptionalDataUrl,
} from "../utils/dataUrl";

const NOT_FOUND_MESSAGE = "Certification not found";

const prepare = <TDto extends CreateCertificationDto | UpdateCertificationDto>(
  dto: TDto,
): TDto => {
  const pdfData = normalizeOptionalDataUrl(
    dto.pdfData,
    PDF_MIME_TYPES,
    MAX_PDF_BYTES,
    "The certificate PDF",
  );

  return {
    ...dto,
    ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
    ...(dto.issuer !== undefined ? { issuer: dto.issuer.trim() } : {}),
    ...(pdfData !== undefined ? { pdfData } : {}),
    ...(pdfData === null ? { pdfName: null } : {}),
  };
};

export const certificationService = {
  getAll: () => certificationRepository.findAll(),

  create: (dto: CreateCertificationDto) =>
    certificationRepository.create(prepare(dto)),

  update: async (id: string, dto: UpdateCertificationDto) => {
    const updated = await certificationRepository.update(id, prepare(dto));
    if (!updated) {
      throw new AppError(NOT_FOUND_MESSAGE, 404);
    }
    return updated;
  },

  delete: async (id: string): Promise<void> => {
    const deleted = await certificationRepository.delete(id);
    if (!deleted) {
      throw new AppError(NOT_FOUND_MESSAGE, 404);
    }
  },
};
