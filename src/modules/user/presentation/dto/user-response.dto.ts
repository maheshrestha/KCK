import { UserRole } from "prisma/generated/enums";

export class UserResponseDto {
  id: string;
  userName: string;
  email?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
