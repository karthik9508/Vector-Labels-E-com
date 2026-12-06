import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");
  const requestedDestination = next?.startsWith("/") && !next.startsWith("//")
    ? new URL(next, request.url)
    : new URL("/dashboard", request.url);
  const destination = requestedDestination.origin === request.nextUrl.origin
    ? requestedDestination
    : new URL("/dashboard", request.url);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(destination);
    }
  }

  const loginUrl = new URL("/auth/login", request.url);
  loginUrl.searchParams.set("error", "google_oauth_failed");
  return NextResponse.redirect(loginUrl);
}
