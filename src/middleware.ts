import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Edge middleware for security headers and basic rate limiting
// Note: Full rate limiting is in src/lib/security.ts (applied at route level)

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const { pathname } = request.nextUrl;

  // ── Security Headers ──────────────────────────────────────────────────
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");

  if (process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  // CSP: allow Stripe, OpenStreetMap tiles, Google Fonts
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://api.stripe.com https://*.tile.openstreetmap.org",
    "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
    "object-src 'none'",
    "base-uri 'self'",
  ].join("; ");
  response.headers.set("Content-Security-Policy", csp);

  // ── CORS for Public API ───────────────────────────────────────────────
  if (pathname.startsWith("/api/public/") || pathname.startsWith("/api/embed/")) {
    const origin = request.headers.get("origin") || "*";
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, X-API-Key");
    response.headers.set("Access-Control-Max-Age", "86400");
  }

  // ── X-Frame-Options: allow iframe embedding for widget ────────────────
  if (pathname.startsWith("/embed/")) {
    response.headers.set("X-Frame-Options", "ALLOWALL");
    response.headers.delete("Content-Security-Policy");
  } else {
    response.headers.set("X-Frame-Options", "DENY");
  }

  // ── Request ID for traceability ───────────────────────────────────────
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  response.headers.set("X-Request-Id", requestId);

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|icons/).*)",
  ],
};
