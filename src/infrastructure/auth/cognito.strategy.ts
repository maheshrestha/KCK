import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { passportJwtSecret } from "jwks-rsa";
import { AppConfigService } from "../config/config.service";

export type CognitoJwtPayload = {
  sub?: string;
  username?: string;
  "cognito:username"?: string;
  email?: string;
  token_use?: string;
  tokenUse?: string;
  [key: string]: unknown;
};

export type AuthenticatedUser = {
  sub?: string;
  username?: string;
  email?: string;
  tokenUse?: string;
};

@Injectable()
export class CognitoStrategy extends PassportStrategy(Strategy, "jwt") {
  constructor(private readonly config: AppConfigService) {
    const region = config.cognitoRegion;
    const userPoolId = config.cognitoUserPoolId;
    const clientId = config.cognitoClientId;
    const issuerUrl = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;
    const jwksUri = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}/.well-known/jwks.json`;

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      audience: clientId,
      issuer: issuerUrl,
      algorithms: ["RS256"],
      secretOrKeyProvider: passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri,
      }),
    });
  }

  validate(payload: CognitoJwtPayload): AuthenticatedUser {
    return {
      sub: payload.sub,
      username: payload["cognito:username"] ?? payload.username,
      email: payload.email,
      tokenUse: payload.token_use ?? payload.tokenUse,
    };
  }
}
