import { Injectable } from "@nestjs/common";
import { IUserRepository } from "../domain/user.repository.interface";
import { User } from "../domain/user.entity";
import { PrismaService } from "../../../infrastructure/database/prisma.service";
import { CreateUserDto } from "../presentation/dto/create-user.dto";

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserDto & { sub?: string }): Promise<User> {
    return this.prisma.user.create({
      data: {
        sub: data.sub ?? "",
        userName: data.userName,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      },
    });
  }

  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany();
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async findByUserName(userName: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { userName },
    });
  }

  async update(
    id: string,
    data: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>,
  ): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }
}
