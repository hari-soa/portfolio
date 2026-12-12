import { profileService } from "./profileService";
import { educationService } from "./educationService";
import { pathwayService } from "./pathwayService";
import { skillService } from "./skillService";
import { certificationService } from "./certificationService";
import { projectService } from "./projectService";

export const portfolioService = {
  getPortfolio: async () => {
    const [
      profile,
      education,
      pathways,
      skillCategories,
      certifications,
      projects,
    ] = await Promise.all([
      profileService.getProfile(),
      educationService.getAll(),
      pathwayService.getAll(),
      skillService.getAllCategories(),
      certificationService.getAll(),
      projectService.getAll(),
    ]);

    return {
      profile,
      education,
      pathways,
      skillCategories,
      certifications,
      projects,
    };
  },
};
