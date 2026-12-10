export interface CreatePathwayDto {
  title: string;
  period?: string;
  description?: string;
  position?: number;
}

export interface UpdatePathwayDto {
  title?: string;
  period?: string;
  description?: string;
  position?: number;
}
