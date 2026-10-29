import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Inject,
} from "@nestjs/common";
import { ConfigType } from "@nestjs/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "prisma/generated/client";
import { databaseConfig } from "../config/database.config";
import { AppConfigService } from "../config/config.service";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(
    private readonly config: AppConfigService,
    @Inject(databaseConfig.KEY)
    dbConfig: ConfigType<typeof databaseConfig>,
  ) {
    console.log("Database URL:", config.databaseUrl); // Log the database URL for debugging
    // 1. Set up the native driver pool
    const pool = new Pool({
      connectionString: dbConfig.url,
      max: dbConfig.poolSize,
    });

    // 2. Set up the Prisma driver adapter
    const adapter = new PrismaPg(pool);

    // 3. Pass the adapter to the PrismaClient constructor
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
