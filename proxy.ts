import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - /login (the sign-in page itself)
     * - /api/auth (NextAuth's own API routes)
     * - Static files, images, favicon
     */
    "/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};
