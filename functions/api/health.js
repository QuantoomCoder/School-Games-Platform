export async function onRequestGet() {
  return Response.json({
    ok: true,
    service: "school-games-api",
    message: "Cloudflare Pages Functions is running"
  });
}
