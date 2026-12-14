import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { CognitoStrategy } from "./cognito.strategy";
import { CognitoAuthGuard } from "../../common/guards/cognito-auth.guard";
import { AppConfigModule } from "../config/config.module";
import { CognitoUserService } from "./cognito-user.service";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    AppConfigModule,
  ],
  providers: [CognitoStrategy, CognitoAuthGuard, CognitoUserService],
  exports: [CognitoAuthGuard, CognitoUserService],
})
export class AuthModule {}
