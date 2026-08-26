import "next-auth";
import { DefaultSession } from "next-auth";
import "next-auth/jwt";

// ✅ FIX 1: Extracting UserRole to a single source of truth.
// Ab kal ko koi naya role add karna ho (jaise "MODERATOR"), toh sirf yahan change karna padega.
export type UserRole = "STUDENT" | "EDITOR" | "SUPER_ADMIN";

declare module "next-auth" {
  interface User {
    id: string;
    role: UserRole;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"]; // Merge with default fields (name, email, image)
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole; // ✅ Reused the same type here
  }
}