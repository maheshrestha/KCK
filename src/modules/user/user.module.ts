import { Module } from "@nestjs/common";
import { UserController } from "./presentation/user.controller";
import { UserRepository } from "./infrastructure/user.repository";
import { IUserRepository } from "./domain/user.repository.interface";
import { GetUserService } from "./application/queries";
import {
  CreateUserService,
  DeleteUserService,
  UpdateUserService,
} from "./application/commands";
import { AuthModule } from "../../infrastructure/auth/auth.module";

@Module({
  imports: [AuthModule],
  controllers: [UserController],
  providers: [
    GetUserService,
    DeleteUserService,
    UpdateUserService,
    CreateUserService,
    {
      provide: IUserRepository,
      useClass: UserRepository,
    },
  ],
})
export class UserModule {}
