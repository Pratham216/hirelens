/**
 * Cloudflare Pages Function: forwards /api/* to the HireLens API on Render,
 * so the browser only ever talks to one domain (login cookies stay
 * first-party). Set API_ORIGIN in the Pages project settings, e.g.
 * https://hirelens-api.onrender.com
 */
interface Env {
  API_ORIGIN: string;
}

export const onRequest = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;
  const incoming = new URL(request.url);
  const target = new URL(
    incoming.pathname + incoming.search,
    env.API_ORIGIN.replace(/\/+$/, "")
  );

  const headers = new Headers(request.headers);
  // The real visitor IP, set by Cloudflare (replaces anything the client sent).
  const visitorIp = request.headers.get("cf-connecting-ip");
  if (visitorIp) {
    headers.set("x-forwarded-for", visitorIp);
  }
  headers.set("x-forwarded-host", incoming.host);
  headers.set("x-forwarded-proto", "https");
  headers.delete("host");

  const hasBody = !["GET", "HEAD"].includes(request.method);
  return fetch(target.toString(), {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: "manual",
  });
};
