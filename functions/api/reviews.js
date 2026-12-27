// Set this Pages secret only after configuring Places API (New), quotas and billing.
export async function onRequestGet({ request, env }) {
  const headers = { "Cache-Control": "private, no-store" };
  const empty = () => new Response(null, {status:204, headers});
  const key = env.BM_REVIEWS_PLACES_KEY;
  if (!key || request.method !== "GET" || request.headers.get("Sec-Fetch-Site") !== "same-origin") return empty();
  try {
    const result = await fetch("https://places.googleapis.com/v1/places/ChIJWUeuI-SdAIIRppUqOOnvKvM", {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsLinks,attributions"
      },
      signal: AbortSignal.timeout(4500)
    });
    if (!result.ok) return empty();
    const data = await result.json();
    const reviews = (data.reviews || []).filter(r =>
      r.originalText?.text?.trim() && r.authorAttribution?.displayName && r.googleMapsUri
    ).sort((a,b) => b.rating - a.rating).slice(0,3);
    if (reviews.length < 2 || !data.rating || !(data.userRatingCount >= 2)) return empty();
    return Response.json({...data,reviews}, {headers});
  } catch {
    return empty();
  }
}
