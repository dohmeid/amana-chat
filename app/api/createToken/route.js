import Ably from "ably";
import { NextResponse } from "next/server";

export async function GET(request) {
  // Get the client's requested ID from the search parameters
  const clientId = request.nextUrl.searchParams.get("clientId");

  if (!clientId) {
    return NextResponse.json(
      { error: "Missing clientId query parameter" },
      { status: 400 }
    );
  }

  // Get the secret API key from the server's environment variables
  const key = process.env.ABLY_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Missing ABLY_API_KEY environment variable" },
      { status: 500, statusText: "Internal Server Error" }
    );
  }

  const rest = new Ably.Rest({ key });

  try {
    // Create a token request for the specific clientId
    // This token is what we'll send back to the client
    const tokenRequest = await rest.auth.createTokenRequest({
      clientId: clientId,
    });

    return NextResponse.json(tokenRequest);
  } catch (err) {
    console.error("Ably token request error:", err);
    return NextResponse.json(
      { error: `Token creation failed: ${err.message}` },
      { status: 500, statusText: "Internal Server Error" }
    );
  }
}