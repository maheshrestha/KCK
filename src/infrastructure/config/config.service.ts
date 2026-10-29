import { Injectable, Inject } from "@nestjs/common";
import { ConfigType } from "@nestjs/config";
import { databaseConfig } from "./database.config";
import { awsConfig } from "./aws.config";

@Injectable()
export class AppConfigService {
  constructor(
    @Inject(databaseConfig.KEY)
    private readonly database: ConfigType<typeof databaseConfig>,

    @Inject(awsConfig.KEY)
    private readonly aws: ConfigType<typeof awsConfig>,
  ) {}

  get databaseUrl(): string {
    return this.database.url;
  }

  get awsRegion(): string {
    return this.aws.region;
  }

  get sqsQueueUrl(): string {
    return this.aws.sqsQueueUrl;
  }
}
