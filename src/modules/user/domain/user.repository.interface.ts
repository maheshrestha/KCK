import { User } from "./user.entity";

export interface IUserRepository {
  create(
    data: Omit<User, "id" | "createdAt" | "updatedAt" | "email"> & {
      email?: string;
      password: string;
    },
  ): Promise<User>;
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByUserName(userName: string): Promise<User | null>;
  update(
    id: string,
    data: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>,
  ): Promise<User>;
  delete(id: string): Promise<void>;
}

export const IUserRepository = Symbol("IUserRepository");
