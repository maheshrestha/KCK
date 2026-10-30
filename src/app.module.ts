import { Module } from "@nestjs/common";
import { DatabaseModule } from "./infrastructure/database/database.module";
import { UserModule } from "./modules/user/user.module";
import { ConfigModule } from "@nestjs/config";
import { databaseConfig } from "./infrastructure/config/database.config";
import { envValidationSchema } from "./infrastructure/config/env.validation";
import { AuthModule } from "./infrastructure/auth/auth.module";
import { awsConfig } from "./infrastructure/config/aws.config";
import { AppLoggerService } from "./infrastructure/logger/app-logger.service";

@Module({
  imports: [
    DatabaseModule,
    UserModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, awsConfig],
      validationSchema: envValidationSchema,
    }),
  ],
  providers: [AppLoggerService],
  exports: [AppLoggerService],
})
export class AppModule {}
