import { profileService } from "./profileService";
import { educationService } from "./educationService";
import { pathwayService } from "./pathwayService";
import { skillService } from "./skillService";
import { certificationService } from "./certificationService";

export const portfolioService = {
  getPortfolio: async () => {
    const [profile, education, pathways, skillCategories, certifications] = await Promise.all([
      profileService.getProfile(),
      educationService.getAll(),
      pathwayService.getAll(),
      skillService.getAllCategories(),
      certificationService.getAll(),
    ]);

    return {
      profile,
      education,
      pathways,
      skillCategories,
      certifications,
      projects: [],
    };
  },
};
