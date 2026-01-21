export const runtime = "nodejs";

import { logger } from "@/lib/utils/logger";

const PROFILE_API_BASE_URL = process.env.NEXT_PUBLIC_PROFILE_API_BASE_URL || process.env.PROFILE_API_BASE_URL || "";
const PROFILE_API_URL = `${PROFILE_API_BASE_URL}/api/v1/user/my-profile`;

export async function POST(req: Request) {
  try {
    if (!PROFILE_API_BASE_URL) {
      logger.error("PROFILE_API_BASE_URL is not configured");
      return new Response(
        JSON.stringify({ error: "Profile API base URL is not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { token } = body as { token: string };

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Token is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Call the profile API with the bearer token
    const profileResponse = await fetch(PROFILE_API_URL, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    // Handle different response statuses
    if (profileResponse.status === 401) {
      return new Response(
        JSON.stringify({ 
          error: "Unauthorized - Invalid or expired token",
          status: 401 
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    if (profileResponse.status === 404) {
      return new Response(
        JSON.stringify({ 
          error: "User not found",
          status: 404 
        }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!profileResponse.ok) {
      const errorText = await profileResponse.text();
      return new Response(
        JSON.stringify({ 
          error: `Profile API error: ${errorText}`,
          status: profileResponse.status 
        }),
        { 
          status: profileResponse.status, 
          headers: { "Content-Type": "application/json" } 
        }
      );
    }

    const profileData = await profileResponse.json();

    return new Response(
      JSON.stringify({ 
        profile: profileData
      }),
      { 
        status: 200, 
        headers: { "Content-Type": "application/json" } 
      }
    );
  } catch (error) {
    logger.error("Error in profile API route:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred" 
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

