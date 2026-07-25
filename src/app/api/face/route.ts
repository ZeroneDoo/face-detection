import { NextRequest, NextResponse } from "next/server";

const API_URL = "https://face.terahelix.id/api/v1/face";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Face verification proxy error:", error);
    return NextResponse.json(
      { error: "Verification failed. Please check your connection." },
      { status: 500 }
    );
  }
}