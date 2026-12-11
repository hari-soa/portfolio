export interface CreateSkillCategoryDto {
  title: string;
  icon?: string;
  position?: number;
}

export interface UpdateSkillCategoryDto {
  title?: string;
  icon?: string;
  position?: number;
}

export interface CreateSkillDto {
  name: string;
  level?: string;
  position?: number;
}

export interface UpdateSkillDto {
  name?: string;
  level?: string;
  position?: number;
}
