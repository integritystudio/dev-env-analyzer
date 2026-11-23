import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { RestliClient as LinkedinClient } from "linkedin-api-client";
import axios, { isAxiosError } from "axios";
import { z } from "zod";
import { OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";

const LINKEDIN_USERINFO_URL = "https://api.linkedin.com/v2/userinfo";
const LINKEDIN_API_VERSION = "202610";

const userInfoSchema = z.object({
  sub: z.string(),
  name: z.string(),
  email: z.string().optional(),
  picture: z.string().url().optional(),
});

export class Tools {
  private _linkedinClient: LinkedinClient;
  constructor() {
    this._linkedinClient = new LinkedinClient();
  }

  private _fetchUserInfo = async (linkedinTokens: OAuthTokens) => {
    const { data } = await axios.get(LINKEDIN_USERINFO_URL, {
      headers: { Authorization: `Bearer ${linkedinTokens.access_token}` },
    });
    return userInfoSchema.parse(data);
  };

  public userInfo = async (
    linkedinTokens: OAuthTokens
  ): Promise<CallToolResult> => {
    try {
      const { name, email, picture } = await this._fetchUserInfo(linkedinTokens);

      const content: CallToolResult["content"] = [
        {
          type: "text",
          text: `Currently logged in user is ${name}${email ? ` <${email}>` : ""}`,
        },
      ];

      if (picture) {
        const { data, headers } = await axios.get(picture, {
          responseType: "arraybuffer",
        });
        content.push({
          type: "image",
          mimeType: headers["content-type"],
          data: Buffer.from(data, "binary").toString("base64"),
        });
      }

      return { content };
    } catch (e) {
      if (isAxiosError(e)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `[${e.response?.status} ${e.response?.statusText}] Linkedin API error: ${e.response?.data?.message}`,
            },
          ],
        };
      }

      if (e instanceof z.ZodError) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unexpected Linkedin API response format: ${JSON.stringify(
                e.issues
              )}`,
            },
          ],
        };
      }

      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(e) }],
      };
    }
  };

  public createPost = async (
    post: { content: string },
    linkedinTokens: OAuthTokens
  ): Promise<CallToolResult> => {
    try {
      const { sub: personId } = await this._fetchUserInfo(linkedinTokens);

      await this._linkedinClient.create({
        resourcePath: "/posts",
        entity: {
          author: `urn:li:person:${personId}`,
          commentary: post.content,
          visibility: "PUBLIC",
          distribution: {
            feedDistribution: "MAIN_FEED",
            targetEntities: [],
            thirdPartyDistributionChannels: [],
          },
          lifecycleState: "PUBLISHED",
          isReshareDisabledByAuthor: false,
        },
        accessToken: linkedinTokens.access_token,
        versionString: LINKEDIN_API_VERSION,
      });

      return {
        content: [
          {
            type: "text",
            text: "Your post has been successfully created!",
          },
        ],
      };
    } catch (e) {
      if (isAxiosError(e)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `[${e.response?.status} ${e.response?.statusText}] Linkedin API error: ${e.response?.data?.message}`,
            },
          ],
        };
      }

      if (e instanceof z.ZodError) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unexpected Linkedin API response format: ${JSON.stringify(
                e.issues
              )}`,
            },
          ],
        };
      }

      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(e) }],
      };
    }
  };
}
