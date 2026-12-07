import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");
  const appOrigin = new URL(
    process.env.NEXT_PUBLIC_APP_URL || request.url
  ).origin;
  const requestedDestination = next?.startsWith("/") && !next.startsWith("//")
    ? new URL(next, appOrigin)
    : new URL("/ai-studio", appOrigin);
  const destination = requestedDestination.origin === appOrigin
    ? requestedDestination
    : new URL("/ai-studio", appOrigin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(destination);
    }
  }

  const loginUrl = new URL("/auth/login", appOrigin);
  loginUrl.searchParams.set("error", "google_oauth_failed");
  return NextResponse.redirect(loginUrl);
}
