import { NextResponse, type NextRequest } from "next/server";

import { getSharedNote, SLUG_RE } from "@/lib/shares";

// With Cache Components the status line is sent before a streamed page can call notFound(), so a dead share link
// would answer 200. Checking here, before the page renders, lets unknown, revoked and deleted links return a real 404.
// Only "/s/<slug>" matches: "/s/<slug>/raw" already returns its own 404.
export const config = { matcher: "/s/:slug" };

const goneHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<title>Note not shared · Quick Notes</title>
<script>try{const ui=JSON.parse(localStorage.getItem("notes:ui:v1")||"null");if(ui?.theme==="dark"||ui?.theme==="light")document.documentElement.dataset.theme=ui.theme}catch{}</script>
<style>
:root{color-scheme:light dark;--canvas:light-dark(#efebdf,#242423);--pad:light-dark(#f8f5ec,#2e2e2c);--text:light-dark(#141413,#f5f4ed);--text-secondary:light-dark(#3d3d3a,#c2c0b6);--text-muted:light-dark(#4d4c47,#b0aea6);--border:light-dark(rgb(31 30 29 / .12),rgb(255 255 255 / .1));--primary:light-dark(#2b2a27,#8fa3bf);--on-accent:light-dark(#f8f5ec,#141413);--ring:light-dark(#44597a,#8fa3bf);--elev-pad:0 1px 2px rgb(20 20 19 / .04),0 12px 32px -12px rgb(20 20 19 / .12)}
:root[data-theme="light"]{color-scheme:light}:root[data-theme="dark"]{color-scheme:dark}
*{box-sizing:border-box}html,body{min-height:100%}body{margin:0;min-height:100svh;display:flex;flex-direction:column;overflow-x:clip;background:var(--canvas);color:var(--text);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.frame{width:min(calc(100% - 32px),1120px);min-width:0;margin-inline:auto}
header{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:inline-flex;min-width:0;align-items:center;gap:10px;color:var(--text);font-size:.94rem;font-weight:600;letter-spacing:-.02em;text-decoration:none;white-space:nowrap}
.brand svg{display:block;flex:none;width:30px;height:30px}
.button{min-height:40px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 14px;border:1px solid transparent;border-radius:10px;background:var(--primary);color:var(--on-accent);font-size:.84rem;font-weight:600;text-decoration:none;white-space:nowrap;transition:filter 150ms ease-out}
.button:hover{filter:brightness(1.08)}a:focus-visible{outline:2px solid var(--ring);outline-offset:3px}
main{flex:1;min-width:0;padding-block:26px 36px}
.paper{width:100%;min-height:min(62svh,480px);display:grid;place-items:center;padding:clamp(28px,6vw,64px);border:1px solid var(--border);border-radius:10px;background:var(--pad);box-shadow:var(--elev-pad)}
.message{width:100%;max-width:560px;margin-inline:auto;text-align:center}
h1{margin:0;color:var(--text);font-family:Georgia,"Times New Roman",serif;font-size:clamp(1.8rem,4vw,2.35rem);font-weight:400;letter-spacing:-.025em;line-height:1.2;text-wrap:balance}
p{margin:14px 0 24px;color:var(--text-secondary);font-size:.98rem;line-height:1.65}
footer{padding-block:10px 24px;color:var(--text-muted);font-size:.78rem;line-height:1.6;text-align:center}
footer a{color:inherit;text-decoration:underline;text-decoration-color:var(--border);text-underline-offset:.2em}
@media(max-width:480px){header{min-height:68px}.brand{gap:8px}.button{min-height:36px;gap:5px;padding-inline:10px;font-size:.76rem}main{padding-block:14px 26px}.paper{min-height:60svh;padding:26px 20px;border-radius:8px}}
@media(max-width:350px){header{gap:8px}.brand{gap:6px;font-size:.84rem}.brand svg{width:26px;height:26px}.button{gap:4px;padding-inline:8px;font-size:.72rem}.paper{padding-inline:16px}}
</style></head>
<body><header class="frame"><a class="brand" href="/" aria-label="Quick Notes home"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="24" fill="#2b2a27"/><rect x="28" y="20" width="44" height="56" rx="8" fill="#8fa3bf" transform="rotate(-12 50 82)"/><g transform="rotate(5 50 82)"><rect x="28" y="20" width="44" height="56" rx="8" fill="#f8f5ec"/><line x1="34" y1="58" x2="66" y2="58" stroke="#8fa3bf" stroke-width="3" stroke-linecap="round"/><circle cx="45" cy="47" r="10" fill="none" stroke="#2b2a27" stroke-width="6.5"/><path d="M55 37V68" fill="none" stroke="#2b2a27" stroke-width="6.5" stroke-linecap="round"/></g></svg><span>Quick Notes</span></a><a class="button" href="/write">Open Quick Notes <span aria-hidden="true">↗</span></a></header>
<main class="frame"><section class="paper"><div class="message"><h1>This note isn’t shared anymore</h1><p>The link may have been turned off, or the note may have been deleted.</p><a class="button" href="/">Go to Quick Notes</a></div></section></main>
<footer class="frame">Shared with <a href="/">Quick Notes</a></footer></body></html>`;

function gone(): Response {
  return new Response(goneHtml, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export async function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2] ?? "";
  if (!SLUG_RE.test(slug)) return gone();

  try {
    if (!(await getSharedNote(slug))) return gone();
  } catch {
    // Database trouble is not proof the link is dead: let the page render and handle it.
  }
  return NextResponse.next();
}
