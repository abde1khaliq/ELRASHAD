import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

const API_URL = process.env.API_URL || "http://localhost:8080";

function parseJwt(token: string): { sub?: string; exp?: number } | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    return JSON.parse(Buffer.from(parts[1], "base64").toString());
  } catch {
    return null;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const res = await fetch(`${API_URL}/api/users/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          if (!res.ok) {
            return null;
          }

          const data = await res.json();
          if (!data.accessToken) {
            return null;
          }

          const parsed = parseJwt(data.accessToken);
          const userId = parsed?.sub ? String(parsed.sub) : (credentials.email as string);

          return {
            id: userId,
            email: credentials.email as string,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        const userAuth = user as { accessToken?: string; refreshToken?: string };
        const parsed = userAuth.accessToken ? parseJwt(userAuth.accessToken) : null;
        return {
          ...token,
          accessToken: userAuth.accessToken,
          refreshToken: userAuth.refreshToken,
          id: user.id,
          accessTokenExpires: parsed?.exp
            ? parsed.exp * 1000
            : Date.now() + 14 * 60 * 1000,
        };
      }

      // If access token has not expired yet, return it (with 60-second buffer)
      if (
        token.accessTokenExpires &&
        Date.now() < (token.accessTokenExpires as number) - 60 * 1000
      ) {
        return token;
      }

      // Access token has expired, refresh it
      if (!token.refreshToken) {
        return { ...token, error: "NoRefreshTokenError" };
      }

      try {
        const res = await fetch(`${API_URL}/api/users/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            refreshToken: token.refreshToken,
          }),
        });

        const refreshed = await res.json();

        if (!res.ok || !refreshed.accessToken) {
          throw refreshed;
        }

        const parsed = parseJwt(refreshed.accessToken);

        return {
          ...token,
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken ?? token.refreshToken,
          accessTokenExpires: parsed?.exp
            ? parsed.exp * 1000
            : Date.now() + 14 * 60 * 1000,
          error: undefined,
        };
      } catch (error) {
        console.error("Error refreshing access token:", error);
        return {
          ...token,
          error: "RefreshAccessTokenError",
        };
      }
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = (token.id as string) || (token.sub as string);
      }
      if (token?.accessToken) {
        session.accessToken = token.accessToken as string;
      }
      if (token?.refreshToken) {
        session.refreshToken = token.refreshToken as string;
      }
      if (token?.error) {
        session.error = token.error as string;
      }
      return session;
    },
  },
});
