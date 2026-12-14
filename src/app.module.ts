import { Module } from "@nestjs/common";
import { DatabaseModule } from "./infrastructure/database/database.module";
import { UserModule } from "./modules/user/user.module";
import { AuthModule } from "./infrastructure/auth/auth.module";
import { AppConfigModule } from "./infrastructure/config/config.module";
import { AppLoggerModule } from "./infrastructure/logger/app-logger.module";

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    AuthModule,
    AppConfigModule, // global
    AppLoggerModule, // global
  ],
})
export class AppModule {}
