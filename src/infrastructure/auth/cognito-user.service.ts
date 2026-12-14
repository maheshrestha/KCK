import { Injectable } from "@nestjs/common";
import {
  AdminCreateUserCommand,
  AdminCreateUserCommandOutput,
  AdminDeleteUserCommand,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider";
import { AppConfigService } from "../config/config.service";
import { CreateUserDto } from "../../modules/user/presentation/dto/create-user.dto";

@Injectable()
export class CognitoUserService {
  constructor(private readonly config: AppConfigService) {}

  async createUser(
    createUserDto: CreateUserDto,
  ): Promise<AdminCreateUserCommandOutput> {
    const client = new CognitoIdentityProviderClient({
      region: this.config.awsRegion,
      endpoint: "https://cognito-idp.ap-southeast-2.amazonaws.com",
      credentials: {
        accessKeyId: this.config.awsAccessKeyId,
        secretAccessKey: this.config.awsSecretAccessKey,
      },
    });

    const userAttributes = [
      { Name: "given_name", Value: createUserDto.firstName },
      { Name: "family_name", Value: createUserDto.lastName },
      ...(createUserDto.email
        ? [
            { Name: "email", Value: createUserDto.email },
            { Name: "email_verified", Value: "true" },
          ]
        : []),
    ];

    return await client.send(
      new AdminCreateUserCommand({
        UserPoolId: this.config.cognitoUserPoolId,
        Username: createUserDto.userName,
        UserAttributes: userAttributes,
        TemporaryPassword: createUserDto.password,
        MessageAction: "SUPPRESS",
      }),
    );
  }

  async deleteUser(username: string): Promise<void> {
    const client = new CognitoIdentityProviderClient({
      region: this.config.awsRegion,
    });

    await client.send(
      new AdminDeleteUserCommand({
        UserPoolId: this.config.cognitoUserPoolId,
        Username: username,
      }),
    );
  }
}
