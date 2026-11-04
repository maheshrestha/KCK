import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Patch,
  ParseUUIDPipe,
} from "@nestjs/common";
import {
  CreateUserService,
  DeleteUserService,
  UpdateUserService,
} from "../application/commands";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UserResponseDto } from "./dto/user-response.dto";
import { GetUserService } from "../application/queries/get-user.query";
import { CurrentUser } from "@src/common/decorators/current-user.decorators";
import { AuthenticatedUser } from "../../../infrastructure/auth/cognito.strategy";

@Controller("users")
export class UserController {
  constructor(
    private readonly createUserService: CreateUserService,
    private readonly updateUserService: UpdateUserService,
    private readonly deleteUserService: DeleteUserService,
    private readonly getUserService: GetUserService,
  ) {}

  @Get("me")
  me(@CurrentUser() currentUser: AuthenticatedUser | undefined) {
    return currentUser;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.createUserService.createUser(createUserDto);
  }

  @Get()
  async findAll(): Promise<UserResponseDto[]> {
    return this.getUserService.getAllUsers();
  }

  @Get(":id")
  async findOne(
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    return this.getUserService.getUserById(id);
  }

  @Patch(":id")
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.updateUserService.updateUser(id, updateUserDto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.deleteUserService.deleteUser(id);
  }
}
