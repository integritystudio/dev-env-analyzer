import { OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";
import { AccessToken3LResponse } from "linkedin-api-client";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { Session } from "./SessionsStore.js";
import { JsonFileStore } from "./JsonFileStore.js";

const TOKENS_FILE_NAME = "tokens.json";

type AccessTokenPayload = {
  jti: string;
  iat: number;
  exp: number;
  aud: string;
  scopes?: string[];
};

type StoredTokens = {
  mcpServerToken: OAuthTokens;
  linkedinTokens: OAuthTokens;
};

export class TokensStore {
  private _file = new JsonFileStore<StoredTokens>(TOKENS_FILE_NAME);
  private _tokensById = this._file.load();

  private _TOKEN_DURATION_MINUTES = 60;
  private _jwtSecret: string;

  constructor() {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not set");
    }
    this._jwtSecret = jwtSecret;
  }

  public getTokens = (id: string) => this._tokensById[id];

  public storeTokens = (
    session: Session,
    linkedinTokens: AccessToken3LResponse
  ) => {
    const id = randomUUID();
    const nowInSeconds = Math.floor(Date.now() / 1000);
    const expiresInSeconds = 60 * this._TOKEN_DURATION_MINUTES;
    const payload: AccessTokenPayload = {
      jti: id,
      iat: nowInSeconds,
      exp: nowInSeconds + expiresInSeconds,
      aud: session.client.client_id,
      scopes: session.params.scopes,
    };

    const accessToken = jwt.sign(payload, this._jwtSecret);

    this._tokensById[id] = {
      mcpServerToken: {
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: expiresInSeconds,
        scope: session.params.scopes?.join(" "),
      },
      linkedinTokens: { ...linkedinTokens, token_type: "Bearer" },
    };
    this._file.save(this._tokensById);

    return { id };
  };

  public parseAccessToken = (accessToken: string) =>
    jwt.verify(accessToken, this._jwtSecret) as AccessTokenPayload;
}
