export interface LoginDto {
  email: string;
  password: string;
}

export interface UpdateCredentialsDto {
  currentPassword: string;
  email?: string;
  newPassword?: string;
}
