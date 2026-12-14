import { UserRole } from "prisma/generated/enums";

export class User {
  constructor(
    public readonly id: string,
    public readonly sub: string,
    public readonly userName: string,
    public readonly email: string | undefined,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly role: UserRole,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
