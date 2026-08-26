import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    
    // ✅ FIX 1: Removed console.log(token) to prevent sensitive data leaks in production logs.

    // ✅ FIX 2: Admin Route Protection (RBAC) - Handling both SUPER_ADMIN and EDITOR
    if (path.startsWith("/admin") || path.startsWith("/api/admin")) {
      if (token?.role !== "SUPER_ADMIN" && token?.role !== "EDITOR") {
        
        // ✅ FIX 3: If an API request fails authorization, return JSON instead of a Next.js HTML redirect.
        if (path.startsWith("/api/")) {
          return NextResponse.json(
            { error: "Forbidden. Admin access required." },
            { status: 403 }
          );
        }

        // For standard page requests, redirect to the unauthorized UI
        return NextResponse.redirect(new URL("/unauthorized", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // True return karne par hi middleware function chalega (User must be logged in for matcher routes)
      authorized: ({ token }) => !!token,
    },
  }
);

// Ye middleware sirf in routes par chalega
export const config = {
  matcher: ["/admin/:path*", "/bookmarks", "/api/admin/:path*"],
};