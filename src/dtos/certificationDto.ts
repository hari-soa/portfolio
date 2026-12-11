export interface CreateCertificationDto {
  title: string;
  issuer?: string;
  issuedDate?: string;
  credentialId?: string;
  pdfName?: string | null;
  pdfData?: string | null;
  position?: number;
}

export interface UpdateCertificationDto {
  title?: string;
  issuer?: string;
  issuedDate?: string;
  credentialId?: string;
  pdfName?: string | null;
  pdfData?: string | null;
  position?: number;
}
