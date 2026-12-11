export interface Skill {
  id: string;
  categoryId: string;
  name: string;
  level: string;
  position: number;
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: string;
  position: number;
  skills: Skill[];
}
