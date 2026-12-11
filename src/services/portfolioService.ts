import { profileService } from "./profileService";
import { educationService } from "./educationService";
import { pathwayService } from "./pathwayService";
import { skillService } from "./skillService";

export const portfolioService = {
  getPortfolio: async () => {
    const [profile, education, pathways, skillCategories] = await Promise.all([
      profileService.getProfile(),
      educationService.getAll(),
      pathwayService.getAll(),
      skillService.getAllCategories(),
    ]);

    return {
      profile,
      education,
      pathways,
      skillCategories,
      certifications: [],
      projects: [],
    };
  },
};
