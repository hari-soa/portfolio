export interface CreateEducationDto {
  period?: string;
  degree: string;
  institution: string;
  milestone?: string;
  position?: number;
}

export interface UpdateEducationDto {
  period?: string;
  degree?: string;
  institution?: string;
  milestone?: string;
  position?: number;
}
