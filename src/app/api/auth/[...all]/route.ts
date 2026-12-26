import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Better Auth handles every request to /api/auth/..., such as
// /api/auth/sign-in/email.
export const { GET, POST } = toNextJsHandler(auth);
