export interface Owner {
  id: string;
  email: string;
  createdAt: Date;
}

export interface OwnerCredentials extends Owner {
  password: string;
}
