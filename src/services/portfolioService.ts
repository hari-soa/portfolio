import { profileService } from "./profileService";
import { educationService } from "./educationService";
import { pathwayService } from "./pathwayService";

export const portfolioService = {
  getPortfolio: async () => {
    const [profile, education, pathways] = await Promise.all([
      profileService.getProfile(),
      educationService.getAll(),
      pathwayService.getAll(),
    ]);

    return {
      profile,
      education,
      pathways,
      skillCategories: [],
      certifications: [],
      projects: [],
    };
  },
};
