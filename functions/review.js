const google = "https://search.google.com/local/writereview?placeid=ChIJWUeuI-SdAIIRppUqOOnvKvM";
const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
};
const key = (url,id) => new Request(new URL("/.review-check/" + id, url));

async function legacyCheck(url,message="") {
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  await caches.default.put(key(url,id),new Response(JSON.stringify({token,expires:Date.now()+300000}),{
    headers:{"Cache-Control":"public, max-age=300","Content-Type":"application/json"}
  }));
  return page(message, `<input type="hidden" name="id" value="${id}">
<div hidden aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
<button type="submit" name="confirm" value="${token}">I’m human · Continue to Google</button>`);
}

function page(message,fields,responseHeaders=headers) {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Write a Google review | Bull Moose Climate Systems</title>
<style>
*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;min-height:100svh;background:#f7f5ef;color:#18394d;font:16px/1.5 system-ui,sans-serif;padding:8px}
main{width:min(100%,390px);padding:clamp(12px,4vw,26px);background:white;border-radius:18px;box-shadow:0 5px 25px #18394d12}
strong{font-size:14px;color:#22577a}h1{font-size:24px;margin:14px 0 0}p{margin:8px 0 20px;color:#465761}
button{display:block;width:100%;padding:12px;border-radius:9px;font:inherit;margin:8px 0 16px;border:1px solid #85939a}
button{border:none;color:white;background:#205779;cursor:pointer;font-weight:600}a{color:#205779;font-size:14px} [role=alert]{color:#a0311b}
</style></head><body><main>
<strong>Bull Moose Climate Systems</strong><h1>Write a Google review</h1>
<p>You’ll write your review on Google.</p>
${message ? '<p role="alert">'+message+'</p>' : ''}
<form method="post" action="/review">
${fields}</form>
<a href="/#bm-reviews">Back to Bull Moose</a></main></body></html>`,{headers:responseHeaders});
}

const action = "google_review";
const hosts = ["bullmooseclimate.com", "www.bullmooseclimate.com"];
function turnstilePage(message="") {
  const nonce = crypto.randomUUID();
  const policy = headers["Content-Security-Policy"] +
    "; script-src 'nonce-" + nonce + "' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com";
  return page(message, `
<div id="check"></div>
<p id="status" role="status">Checking your browser…</p>
<noscript>Enable JavaScript to complete the check.</noscript>
<p><a href="/review">Retry check</a></p>
<script nonce="${nonce}">
const statusLine = document.getElementById("status");
function retryCheck() {
  statusLine.textContent = "The check didn’t finish. Please retry.";
}
window.startReviewCheck = function () {
  const form = document.querySelector("form");
  turnstile.render("#check", {
    sitekey: "0x4AAAAAAHGx1Siw_m6xK5df",
    action: "${action}", size: "flexible", theme: "light",
    "response-field": false,
    "before-interactive-callback": () => {statusLine.textContent = "Please complete the check above.";},
    "error-callback": retryCheck, "expired-callback": retryCheck, "timeout-callback": retryCheck,
    callback(token) {
      statusLine.textContent = "Verifying…";
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = "cf-turnstile-response";
      input.value = token;
      form.append(input);
      form.submit();
    }
  });
};
</script>
<script nonce="${nonce}" src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=startReviewCheck&amp;render=explicit" defer></script>
`, {...headers, "Content-Security-Policy":policy});
}

async function verifyReview(request,secret) {
  const token = new URLSearchParams(await request.text()).get("cf-turnstile-response");
  if (token && token.length <= 2048) {
    try {
      const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method:"POST", body:new URLSearchParams({secret,response:token}),
        signal:AbortSignal.timeout(8000)
      });
      if (result.ok) {
        const check = await result.json();
        if (check.success === true && check.action === action && hosts.includes(check.hostname)
            && check.hostname === new URL(request.url).hostname) {
          return new Response(null,{status:303,headers:{...headers,Location:google}});
        }
      }
    } catch {
      // Never log submitted tokens or the private key.
    }
  }
  return page("We couldn’t verify this visit. Please try again.", '<a href="/review">Try again</a>');
}

export async function onRequest({request,env={}}) {
  const {url,method} = request;
  if (method==="HEAD") return new Response(null,{headers});
  // Keep the existing flow until the production binding is provisioned.
  // Cloudflare Pages reads this encrypted binding from the deployed environment.
  const secret = env.REVIEW_TURNSTILE_SECRET;
  if (method==="GET") return secret ? turnstilePage() : legacyCheck(url);
  if (method!=="POST") return new Response(null,{status:405,headers});
  if (secret) return verifyReview(request,secret);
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
        return legacyCheck(url,"Please tap the button again to continue.");
      }
    }
  }
  return legacyCheck(url,"This check expired. Tap again to continue.");
}
