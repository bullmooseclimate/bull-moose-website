// Older cached homepages may still request this retired endpoint.
export function onRequestGet() {
  return new Response(null, {status:204});
}
