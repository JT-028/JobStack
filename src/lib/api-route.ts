import { fail } from "@/lib/api-response";
import type { NextRequest } from "next/server";

/**
 * Wrap route handlers so unexpected DB/runtime errors return a generic 500
 * instead of leaking driver messages.
 */
export function withApiHandler<
  TRequest extends Request = NextRequest,
  TContext = unknown,
>(
  handler: (request: TRequest, context: TContext) => Promise<Response> | Response,
) {
  return async (request: TRequest, context: TContext) => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error("[api]", request.method, new URL(request.url).pathname, error);
      return fail("INTERNAL", "Something went wrong", 500);
    }
  };
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function invalidId() {
  return fail("VALIDATION", "Invalid id", 400, "id");
}
