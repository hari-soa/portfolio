export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  credentialId: string;
  pdfName: string | null;
  pdfData: string | null;
  position: number;
}
