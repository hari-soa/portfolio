import { profileService } from "./profileService";

export const portfolioService = {
  getPortfolio: async () => ({
    profile: await profileService.getProfile(),
    education: [],
    pathways: [],
    skillCategories: [],
    certifications: [],
    projects: [],
  }),
};
