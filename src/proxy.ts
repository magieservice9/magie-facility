import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "./i18n/config";

export function proxy(request: NextRequest) {
  const segment = request.nextUrl.pathname.split("/")[1];
  const headers = new Headers(request.headers);
  headers.set("x-magie-locale", isLocale(segment) ? segment : defaultLocale);
  // Payload checks the interface cookie before the browser's preferred languages.
  const admin = segment === "gestion-magie" || segment === "api";
  const language = request.cookies.get("payload-lng")?.value;
  if (admin && (!language || !isLocale(language))) {
    headers.set("accept-language", defaultLocale);
  }
  return NextResponse.next({ request: { headers } });
}
export const config = {
  matcher: ["/gestion-magie/:path*", "/api/:path*", "/", "/es/:path*", "/de/:path*", "/fr/:path*", "/it/:path*"],
};
