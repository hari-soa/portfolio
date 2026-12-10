export interface UpdateProfileDto {
  fullName?: string;
  role?: string;
  tagline?: string;
  bio?: string;
  approach?: string;
  interests?: string[];
  portrait?: string | null;
  email?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  location?: string;
}
