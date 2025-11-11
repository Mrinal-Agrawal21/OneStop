import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    // You can add additional logic here if needed
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        // If token exists, user is authenticated
        return !!token
      },
    },
    pages: {
      signIn: "/signIn", // Redirect to sign-in page if not authenticated
    },
  }
)

// Configure which routes should be protected by the middleware
export const config = {
  matcher: [
    "/dashboard/:path*", // Protect all routes under /dashboard
    "/api/user/:path*",  // Protect API routes under /api/user
  ]
}
