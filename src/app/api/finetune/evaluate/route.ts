export const runtime = "nodejs";

import { logger } from "@/lib/utils/logger";

const FINETUNE_API_BASE_URL = process.env.NEXT_PUBLIC_FINETUNE_API_BASE_URL || "https://devhub.getsolo.tech";
const FINETUNE_API_URL = `${FINETUNE_API_BASE_URL}/api/v1/internal/evaluate`;

interface EvaluateRequestBody {
  token: string;
  [key: string]: unknown;
}

interface ErrorDataShape {
  message?: string;
  error?: string;
  details?: unknown;
}

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch (parseError) {
      logger.error("Failed to parse request body:", parseError);
      return new Response(
        JSON.stringify({ error: "Invalid JSON body", message: "The request body must be valid JSON" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Log the FULL incoming request body from frontend
    console.log("\n========== INCOMING REQUEST FROM FRONTEND ==========");
    console.log("Full Request Body (with token):", JSON.stringify(body, null, 2));
    console.log("===================================================\n");

    const { token, ...requestBody } = body as EvaluateRequestBody;

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Token is required", message: "Authentication token is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Log the request body being sent to external API (without token)
    console.log("\n========== REQUEST TO EXTERNAL API ==========");
    console.log("URL:", FINETUNE_API_URL);
    console.log("Method: POST");
    console.log("Request Body (without token):", JSON.stringify(requestBody, null, 2));
    console.log("Token (first 20 chars):", token.substring(0, 20) + "...");
    console.log("============================================\n");

    // Call the fine-tune evaluate API with the bearer token
    const evaluateResponse = await fetch(FINETUNE_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "accept": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    // Log response status
    console.log("\n========== FINE-TUNE EVALUATE RESPONSE ==========");
    console.log("Status:", evaluateResponse.status);
    console.log("Status Text:", evaluateResponse.statusText);
    console.log("===============================================\n");

    // Handle different response statuses
    if (evaluateResponse.status === 401) {
      return new Response(
        JSON.stringify({ 
          error: "Unauthorized - Invalid or expired token",
          message: "Authentication required",
          status: 401 
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    if (evaluateResponse.status === 402) {
      let errorData: ErrorDataShape = {};
      try {
        const contentType = evaluateResponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          errorData = await evaluateResponse.json();
        } else {
          const text = await evaluateResponse.text();
          errorData = { message: text || "Insufficient credits" };
        }
      } catch {
        errorData = { message: "Insufficient credits" };
      }
      return new Response(
        JSON.stringify({ 
          error: "INSUFFICIENT_CREDITS",
          message: errorData.message || "Insufficient credits",
          status: 402 
        }),
        { status: 402, headers: { "Content-Type": "application/json" } }
      );
    }

    if (evaluateResponse.status === 403) {
      return new Response(
        JSON.stringify({ 
          error: "FORBIDDEN",
          message: "You don't have permission to access this resource",
          status: 403 
        }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    if (evaluateResponse.status === 404) {
      return new Response(
        JSON.stringify({ 
          error: "NOT_FOUND",
          message: "Resource not found",
          status: 404 
        }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    if (evaluateResponse.status === 422) {
      let errorData: ErrorDataShape = {};
      try {
        const contentType = evaluateResponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          errorData = await evaluateResponse.json();
        } else {
          const text = await evaluateResponse.text();
          errorData = { message: text || "Validation failed" };
        }
      } catch {
        errorData = { message: "Validation failed" };
      }
      return new Response(
        JSON.stringify({ 
          error: "VALIDATION_ERROR",
          message: errorData.message || "Validation failed",
          details: errorData.details || [],
          status: 422 
        }),
        { status: 422, headers: { "Content-Type": "application/json" } }
      );
    }

    if (evaluateResponse.status === 400) {
      let errorData: ErrorDataShape = {};
      try {
        const contentType = evaluateResponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          errorData = await evaluateResponse.json();
        } else {
          const text = await evaluateResponse.text();
          errorData = { error: text || "ValidationError: The request contains invalid or missing parameters.", message: text || "Invalid request" };
        }
      } catch {
        errorData = { error: "ValidationError: The request contains invalid or missing parameters.", message: "Invalid request" };
      }
      
      // Log error details
      console.log("\n========== 400 ERROR RESPONSE ==========");
      console.log("Error Data:", JSON.stringify(errorData, null, 2));
      console.log("========================================\n");
      
      return new Response(
        JSON.stringify({ 
          error: errorData.error || "ValidationError: The request contains invalid or missing parameters.",
          message: errorData.message || "Invalid request",
          details: errorData.details || {},
          status: 400 
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!evaluateResponse.ok) {
      let errorText = "";
      try {
        const contentType = evaluateResponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await evaluateResponse.json();
          errorText = errorData.message || errorData.error || JSON.stringify(errorData);
        } else {
          errorText = await evaluateResponse.text();
        }
      } catch {
        errorText = `HTTP ${evaluateResponse.status} error`;
      }
      logger.error(`Fine-tune API error (${evaluateResponse.status}):`, errorText);
      return new Response(
        JSON.stringify({ 
          error: `Fine-tune API error: ${errorText}`,
          message: errorText,
          status: evaluateResponse.status 
        }),
        { 
          status: evaluateResponse.status, 
          headers: { "Content-Type": "application/json" } 
        }
      );
    }

    let responseData: unknown;
    try {
      const contentType = evaluateResponse.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        responseData = await evaluateResponse.json();
      } else {
        const text = await evaluateResponse.text();
        responseData = text ? JSON.parse(text) : {};
      }
    } catch (err) {
      logger.error("Failed to parse success response:", err);
      return new Response(
        JSON.stringify({ 
          error: "Failed to parse response from fine-tune API",
          status: 500 
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Log success response
    console.log("\n========== SUCCESS RESPONSE ==========");
    console.log("Response Data:", JSON.stringify(responseData, null, 2));
    console.log("=====================================\n");

    return new Response(
      JSON.stringify(responseData),
      { 
        status: 200, 
        headers: { "Content-Type": "application/json" } 
      }
    );
  } catch (error) {
    logger.error("Error in fine-tune evaluate API route:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred",
        status: 500 
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
