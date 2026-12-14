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

  get poolSize(): number {
    return this.database.poolSize;
  }

  get awsRegion(): string {
    return this.aws.region;
  }
  get awsAccessKeyId(): string {
    return this.aws.accessKeyId;
  }

  get awsSecretAccessKey(): string {
    return this.aws.secretAccessKey;
  }

  get sqsQueueUrl(): string {
    return this.aws.sqsQueueUrl;
  }

  get cognitoUserPoolId(): string {
    return this.aws.cognitoUserPoolId;
  }

  get cognitoClientId(): string {
    return this.aws.cognitoClientId;
  }
}
