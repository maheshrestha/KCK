import { NotFoundException } from "@nestjs/common";
import { DeleteUserService } from "./delete-user.command";
import { IUserRepository } from "../../domain/user.repository.interface";
import { User } from "../../domain/user.entity";

describe("DeleteUserService", () => {
  let userRepository: jest.Mocked<Pick<IUserRepository, "findById" | "delete">>;
  let service: DeleteUserService;

  beforeEach(() => {
    userRepository = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    service = new DeleteUserService(
      userRepository as unknown as IUserRepository,
    );
  });

  it("throws NotFoundException when the user does not exist", async () => {
    userRepository.findById.mockResolvedValueOnce(null);

    await expect(service.deleteUser("missing-id")).rejects.toThrow(
      NotFoundException,
    );
    expect(userRepository.delete).not.toHaveBeenCalled();
  });

  it("deletes the user when a matching record exists", async () => {
    userRepository.findById.mockResolvedValueOnce({
      id: "user-123",
      userName: "jdoe",
      email: "john@example.com",
      firstName: "John",
      lastName: "Doe",
      role: "Chief",
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    } as User);

    await service.deleteUser("user-123");

    expect(userRepository.delete).toHaveBeenCalledWith("user-123");
  });
});
