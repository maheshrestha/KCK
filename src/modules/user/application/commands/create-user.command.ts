import { Injectable, Inject, ConflictException } from "@nestjs/common";
import { IUserRepository } from "../../domain/user.repository.interface";
import { User } from "../../domain/user.entity";
import { CreateUserDto } from "../../presentation/dto/create-user.dto";
import { UserResponseDto } from "../../presentation/dto/user-response.dto";

@Injectable()
export class CreateUserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findByUserName(
      createUserDto.userName,
    );
    if (existingUser) {
      throw new ConflictException("User with this username already exists");
    }

    const user = await this.userRepository.create(createUserDto);
    return this.mapToResponseDto(user);
  }

  private mapToResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      userName: user.userName,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
