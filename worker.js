
import { routes } from "./backend/src/routes.js";
import { HttpError } from "./backend/src/utils/http-error.js";

const MAX_BODY_BYTES = 100 * 1024;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle API requests
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      try {
        if (request.method === "OPTIONS") {
          return new Response(null, {
            status: 204,
            headers: {
              "Access-Control-Allow-Origin": "*",
              "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type"
            }
          });
        }

        const route = routes[`${request.method} ${url.pathname}`];

        if (!route) {
          throw new HttpError(404, "Unknown API route.");
        }

        let input = {};

        if (request.method === "GET") {
          input = Object.fromEntries(url.searchParams.entries());
        } else if (request.method === "POST") {
          const raw = await request.text();

          if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
            throw new HttpError(413, "Request body is too large.");
          }

          try {
            input = raw ? JSON.parse(raw) : {};
          } catch {
            throw new HttpError(400, "Request body must be valid JSON.");
          }
        }

        const result = await route(input);
        return json(result);

      } catch (error) {
        if (error instanceof HttpError) {
          return json({
            error: error.message,
            field: error.field
          }, error.status);
        }

        console.error("Jothidam API error:", error);

        return json({
          error: "Something went wrong on the server."
        }, 500);
      }
    }

    // Serve frontend files
    return env.ASSETS.fetch(request);
  }
};
    