export const runtime = "nodejs";

import { auth0 } from "@/lib/auth0";
import { logger } from "@/lib/utils/logger";

const PROFILE_API_BASE_URL =
  process.env.NEXT_PUBLIC_PROFILE_API_BASE_URL ||
  process.env.PROFILE_API_BASE_URL ||
  "";
const PROFILE_API_URL = `${PROFILE_API_BASE_URL}/api/v1/user/my-profile`;
const AUTH0_AUDIENCE = process.env.AUTH0_AUDIENCE;

export async function GET() {
  try {
    if (!PROFILE_API_BASE_URL) {
      logger.error("PROFILE_API_BASE_URL is not configured");
      return new Response(
        JSON.stringify({ error: "Profile API base URL is not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const session = await auth0.getSession();
    if (!session) {
      return new Response(
        JSON.stringify({
          error: "Unauthorized - No session",
          status: 401,
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const { token } = await auth0.getAccessToken({
      audience: AUTH0_AUDIENCE ?? undefined,
    });

    if (!token) {
      return new Response(
        JSON.stringify({
          error: "Unauthorized - No access token",
          status: 401,
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const profileResponse = await fetch(PROFILE_API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (profileResponse.status === 401) {
      return new Response(
        JSON.stringify({
          error: "Unauthorized - Invalid or expired token",
          status: 401,
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    if (profileResponse.status === 404) {
      return new Response(
        JSON.stringify({
          error: "User not found",
          status: 404,
        }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!profileResponse.ok) {
      const errorText = await profileResponse.text();
      return new Response(
        JSON.stringify({
          error: `Profile API error: ${errorText}`,
          status: profileResponse.status,
        }),
        {
          status: profileResponse.status,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const profileData = await profileResponse.json();

    return new Response(
      JSON.stringify({
        profile: profileData,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    logger.error("Error in profile API route:", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
