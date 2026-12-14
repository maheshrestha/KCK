import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { IUserRepository } from "../../domain/user.repository.interface";
import { User } from "../../domain/user.entity";
import { UpdateUserDto } from "../../presentation/dto/update-user.dto";
import { UserResponseDto } from "../../presentation/dto/user-response.dto";

@Injectable()
export class UpdateUserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (
      updateUserDto.userName &&
      updateUserDto.userName !== existingUser.userName
    ) {
      const userWithSameUserName = await this.userRepository.findByUserName(
        updateUserDto.userName,
      );
      if (userWithSameUserName) {
        throw new ConflictException("User with this username already exists");
      }
    }

    const updatedUser = await this.userRepository.update(id, updateUserDto);
    return this.mapToResponseDto(updatedUser);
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
