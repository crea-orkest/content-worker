import { makeClientScript } from "./clientScript";

// Config
const SEARCH_TEXT = "Concert voorbij";
const REPLACEMENT_TEXT = "Dit concert is voorbij";
const CLIENT_SCRIPT_PATH = "/__content-worker.js";
const ORIGIN_HOST = "creaorkest.org"; // used for workers.dev staging
const ORIGIN_PROTOCOL = "https";

async function fetchFollow(req: Request, maxRedirects = 5): Promise<Response> {
  let currentReq = req;
  for (let i = 0; i < maxRedirects; i++) {
    const res = await fetch(currentReq);
    if (![301, 302, 307, 308].includes(res.status)) return res;
    const loc = res.headers.get("location");
    if (!loc) return res;
    const nextUrl = new URL(loc, currentReq.url).toString();
    currentReq = new Request(nextUrl, currentReq);
  }
  return fetch(currentReq);
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Serve client helper script
    if (url.pathname === CLIENT_SCRIPT_PATH) {
      const js = makeClientScript(SEARCH_TEXT, REPLACEMENT_TEXT);
      return new Response(js, {
        headers: {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "no-store",
        },
      });
    }

    // On workers.dev, proxy to real origin preserving path/query
    let upstreamReq: Request = request;
    if (url.hostname !== ORIGIN_HOST) {
      url.protocol = ORIGIN_PROTOCOL + ":";
      url.hostname = ORIGIN_HOST;
      url.port = "";
      upstreamReq = new Request(url.toString(), request);
    }

    const upstream = await fetchFollow(upstreamReq);
    const ct = upstream.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return upstream;

    const rewriter = new HTMLRewriter().on("head", {
      element(e) {
        e.append(`<script src="${CLIENT_SCRIPT_PATH}" defer></script>`, { html: true });
      },
    });

    return rewriter.transform(upstream);
  },
};
