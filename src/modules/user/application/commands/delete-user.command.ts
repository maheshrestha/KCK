import { Injectable, Inject, NotFoundException } from "@nestjs/common";
import { IUserRepository } from "../../domain/user.repository.interface";

@Injectable()
export class DeleteUserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    await this.userRepository.delete(id);
  }
}
