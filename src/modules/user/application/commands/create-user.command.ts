import {
  Injectable,
  Inject,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { IUserRepository } from "../../domain/user.repository.interface";
import { User } from "../../domain/user.entity";
import { CreateUserDto } from "../../presentation/dto/create-user.dto";
import { UserResponseDto } from "../../presentation/dto/user-response.dto";
import { CognitoUserService } from "../../../../infrastructure/auth/cognito-user.service";
import { AppLoggerService } from "../../../../infrastructure/logger/app-logger.service";

@Injectable()
export class CreateUserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
    private readonly cognitoUserService: CognitoUserService,
    private readonly logger: AppLoggerService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findByUserName(
      createUserDto.userName,
    );
    if (existingUser) {
      throw new ConflictException("User with this username already exists");
    }

    let createdUser: User | null = null;
    let cognitoCreated = false;

    try {
      const cognitoResponse =
        await this.cognitoUserService.createUser(createUserDto);
      const sub =
        cognitoResponse.User?.Attributes?.find(
          (attribute) => attribute.Name === "sub",
        )?.Value ?? null;

      if (!sub) {
        throw new Error("Cognito user did not return a sub claim");
      }

      cognitoCreated = true;
      createdUser = await this.userRepository.create({
        ...createUserDto,
        sub,
      });
    } catch (error) {
      if (createdUser) {
        try {
          await this.userRepository.delete(createdUser.id);
        } catch (rollbackError) {
          this.logger.error(
            `Failed to delete local user ${createdUser.userName} during rollback`,
            rollbackError,
          );
        }
      }

      if (cognitoCreated) {
        try {
          await this.cognitoUserService.deleteUser(createUserDto.userName);
        } catch (rollbackError) {
          this.logger.error(
            `Failed to delete Cognito user ${createUserDto.userName} during rollback`,
            rollbackError,
          );
        }
      }

      const message =
        error instanceof Error ? error.message : "Unknown Cognito error";
      throw new InternalServerErrorException(
        `Failed to create user. Local database record was rolled back: ${message}`,
      );
    }

    return this.mapToResponseDto(createdUser!);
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
