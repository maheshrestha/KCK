import {
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { UserRole } from "prisma/generated/enums";
import { CreateUserService } from "./create-user.command";
import { IUserRepository } from "../../domain/user.repository.interface";
import { CognitoUserService } from "../../../../infrastructure/auth/cognito-user.service";
import { AppLoggerService } from "../../../../infrastructure/logger/app-logger.service";
import { User } from "../../domain/user.entity";
import { AdminCreateUserCommandOutput } from "@aws-sdk/client-cognito-identity-provider";

describe("CreateUserService", () => {
  let userRepository: jest.Mocked<
    Pick<IUserRepository, "findByUserName" | "create" | "delete">
  >;
  let cognitoUserService: jest.Mocked<
    Pick<CognitoUserService, "createUser" | "deleteUser">
  >;
  let logger: Pick<AppLoggerService, "error">;
  let service: CreateUserService;

  const createUserDto = {
    userName: "jdoe",
    password: "StrongPass!123",
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    role: UserRole.Chief,
  };

  beforeEach(() => {
    userRepository = {
      findByUserName: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    };

    cognitoUserService = {
      createUser: jest.fn(),
      deleteUser: jest.fn(),
    };

    logger = {
      error: jest.fn(),
    };

    service = new CreateUserService(
      userRepository as unknown as IUserRepository,
      cognitoUserService as unknown as CognitoUserService,
      logger as unknown as AppLoggerService,
    );
  });

  it("throws ConflictException when username already exists", async () => {
    userRepository.findByUserName.mockResolvedValueOnce({
      id: "1",
      userName: "jdoe",
    } as User);

    await expect(service.createUser(createUserDto)).rejects.toThrow(
      ConflictException,
    );
    expect(cognitoUserService.createUser).not.toHaveBeenCalled();
  });

  it("creates Cognito user first, saves the user, and returns mapped response", async () => {
    userRepository.findByUserName.mockResolvedValueOnce(null);
    cognitoUserService.createUser.mockResolvedValueOnce({
      User: {
        Attributes: [{ Name: "sub", Value: "cognito-sub-123" }],
      },
    } as AdminCreateUserCommandOutput);
    userRepository.create.mockResolvedValueOnce({
      id: "db-user-id",
      sub: "cognito-sub-123",
      userName: "jdoe",
      email: "john@example.com",
      firstName: "John",
      lastName: "Doe",
      role: UserRole.Chief,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    } as User);

    const result = await service.createUser(createUserDto);

    expect(cognitoUserService.createUser).toHaveBeenCalledWith(createUserDto);
    expect(userRepository.create).toHaveBeenCalledWith({
      ...createUserDto,
      sub: "cognito-sub-123",
    });
    expect(result).toMatchObject({
      id: "db-user-id",
      userName: "jdoe",
      email: "john@example.com",
      firstName: "John",
      lastName: "Doe",
      role: UserRole.Chief,
    });
  });

  it("throws InternalServerErrorException when Cognito does not return a sub claim", async () => {
    userRepository.findByUserName.mockResolvedValueOnce(null);
    cognitoUserService.createUser.mockResolvedValueOnce({
      User: {
        Attributes: [{ Name: "email", Value: "john@example.com" }],
      },
    } as AdminCreateUserCommandOutput);

    await expect(service.createUser(createUserDto)).rejects.toThrow(
      InternalServerErrorException,
    );
    expect(userRepository.create).not.toHaveBeenCalled();
    expect(cognitoUserService.deleteUser).not.toHaveBeenCalled();
  });

  it("logs when Cognito rollback fails after a DB insert error", async () => {
    userRepository.findByUserName.mockResolvedValueOnce(null);
    cognitoUserService.createUser.mockResolvedValueOnce({
      User: {
        Attributes: [{ Name: "sub", Value: "cognito-sub-123" }],
      },
    } as AdminCreateUserCommandOutput);
    userRepository.create.mockRejectedValueOnce(new Error("DB failure"));
    cognitoUserService.deleteUser.mockRejectedValueOnce(
      new Error("Cognito delete failed"),
    );

    await expect(service.createUser(createUserDto)).rejects.toThrow(
      InternalServerErrorException,
    );

    expect(cognitoUserService.deleteUser).toHaveBeenCalledWith("jdoe");
    expect(logger.error).toHaveBeenCalled();
  });
});
