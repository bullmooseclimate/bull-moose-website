const google = "https://search.google.com/local/writereview?placeid=ChIJWUeuI-SdAIIRppUqOOnvKvM";
const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
};
const key = (url,id) => new Request(new URL("/.review-check/" + id, url));

async function challenge(url,message="") {
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  await caches.default.put(key(url,id),new Response(JSON.stringify({token,expires:Date.now()+300000}),{
    headers:{"Cache-Control":"public, max-age=300","Content-Type":"application/json"}
  }));
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Write a Google review | Bull Moose Climate Systems</title>
<style>
*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;min-height:100svh;background:#f7f5ef;color:#18394d;font:16px/1.5 system-ui,sans-serif;padding:16px}
main{width:min(100%,390px);padding:26px;background:white;border-radius:18px;box-shadow:0 5px 25px #18394d12}
strong{font-size:14px;color:#22577a}h1{font-size:24px;margin:14px 0 0}p{margin:8px 0 20px;color:#465761}
button{display:block;width:100%;padding:12px;border-radius:9px;font:inherit;margin:8px 0 16px;border:1px solid #85939a}
button{border:none;color:white;background:#205779;cursor:pointer;font-weight:600}a{color:#205779;font-size:14px} [role=alert]{color:#a0311b}
</style></head><body><main>
<strong>Bull Moose Climate Systems</strong><h1>Write a Google review</h1>
<p>You’ll write your review on Google.</p>
${message ? '<p role="alert">'+message+'</p>' : ''}
<form method="post" action="/review">
<input type="hidden" name="id" value="${id}">
<div hidden aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
<button type="submit" name="confirm" value="${token}">I’m human · Continue to Google</button></form>
<a href="/#bm-reviews">Back to Bull Moose</a></main></body></html>`,{headers});
}

export async function onRequest({request}) {
  const {url,method} = request;
  if (method==="HEAD") return new Response(null,{headers});
  if (method==="GET") return challenge(url);
  if (method!=="POST") return new Response(null,{status:405,headers});
  const form = new URLSearchParams(await request.text());
  const id = form.get("id") || "";
  const confirmation = form.get("confirm");
  if (/^[a-f0-9-]{36}$/.test(id)) {
    const entry = key(url,id);
    const saved = await caches.default.match(entry);
    if (saved && await caches.default.delete(entry)) {
      const {token,expires} = await saved.json();
      if (Date.now()<expires) {
        if (token && confirmation === token && !form.get("website")) {
          return new Response(null,{status:303,headers:{...headers,Location:google}});
        }
        return challenge(url,"Please tap the button again to continue.");
      }
    }
  }
  return challenge(url,"This check expired. Tap again to continue.");
}
