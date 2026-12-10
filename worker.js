// ═══════════════════════════════════════════════════════════
const ADMIN_PASSWORD = "admin123";
const PAGE_SIZE = 30;
const CACHE_TTL = 5 * 60 * 1000;
const URL_SAFETY_MARGIN = 90 * 1000;

// ═══════════════════════════════════════════════════════════
export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const p = url.pathname;

      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, X-Admin-Password",
            "Access-Control-Max-Age": "86400"
          }
        });
      }

      if (!env || !env.MOVIES) {
        return json({ error: "KV binding 'MOVIES' পাওয়া যায়নি। Cloudflare Worker Settings > Variables > KV Namespace Bindings চেক করুন।" }, 500);
      }

      if (p === "/api/movies" && request.method === "GET") return listMovies(env, url);
      if (p === "/api/movies" && request.method === "POST") return addMovie(request, env);
      if (p === "/api/movies/update" && request.method === "POST") return updateMovie(request, env);
      if (p.startsWith("/api/movies/") && request.method === "DELETE") return deleteMovie(request, env, p);
      if (p === "/api/login" && request.method === "POST") return login(request);
      if (p === "/api/check-auth" && request.method === "GET") return checkAuth(request);
      if (p === "/api/ads" && request.method === "GET") return getAds(env);
      if (p === "/api/ads" && request.method === "POST") return saveAds(request, env);
      if (p === "/api/home-mode" && request.method === "GET") return getHomeMode(env);
      if (p === "/api/home-mode" && request.method === "POST") return saveHomeMode(request, env);
      if (p === "/api/interval-link" && request.method === "GET") return getIntervalLink(env);
      if (p === "/api/interval-link" && request.method === "POST") return saveIntervalLink(request, env);
      if (p === "/api/ad-frame" && request.method === "GET") return getAdFrame(env);
      if (p === "/api/ad-frame" && request.method === "POST") return saveAdFrame(request, env);
      if (p === "/api/movie" && request.method === "GET") return getSingleMovie(env, url);
      if (p === "/api/fetch-source" && request.method === "POST") return fetchSourceData(request);
      if (p === "/api/refresh-movie" && request.method === "POST") return refreshMovie(request, env);
      if (p === "/api/refresh-all" && request.method === "POST") return refreshAll(request, env);
      if (p === "/api/bulk-update-links" && request.method === "POST") return bulkUpdateLinks(request, env);
      if (p === "/api/silent-refresh" && request.method === "POST") return silentRefresh(request, env);
      if (p === "/api/auto-content" && request.method === "POST") return autoContent(request, env);
      if (p === "/api/movies/related" && request.method === "GET") return getRelatedMovies(env, url);
      if (p === "/api/movies/trending" && request.method === "GET") return getTrendingMovies(env);
      if (p === "/api/movies/track-view" && request.method === "POST") return trackView(request, env);
      if (p === "/api/debug-embed" && request.method === "GET") return debugEmbed(url);
      if (p === "/api/stream" && request.method === "GET") return streamVideo(request, env, url);

      if (p === "/robots.txt") return new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://adultmovie.top/sitemap.xml\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
      if (p === "/sitemap.xml") return sitemap(env);
      if (p === "/") return html(homePage());
      if (p === "/admin") return html(adminPage());
      if (p === "/watch") return await watchPage(url.searchParams.get("id"), env);

      return new Response("404", { status: 404 });
    } catch (err) {
      return json({ error: "Worker Error: " + (err && err.message ? err.message : String(err)) }, 500);
    }
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(autoRefreshAll(env)); }
};

async function parseJsonBody(request) {
  const raw = await request.text();
  if (!raw || !raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error("Invalid JSON body");
  }
}

// ═══════════════════════════════════════════════════════════
function derivePreviewUrl(thumbnail, explicitPreview) {
  if (explicitPreview && String(explicitPreview).trim()) return String(explicitPreview).trim();
  if (!thumbnail) return "";
  const s = String(thumbnail);
  const m = s.match(/^(.*\/)[^\/]+\.(?:jpg|jpeg|png|webp)$/i);
  if (m) return m[1] + "preview.mp4";
  return "";
}

// ═══════════════════════════════════════════════════════════
function getUrlExpiry(url) {
  if (!url) return 0;
  const s = String(url);
  let m;
  m = s.match(/[?&]secure=[^,&]+=+,\s*(\d{10,13})/i);
  if (m) { const t = parseInt(m[1], 10); return t < 1e12 ? t * 1000 : t; }
  m = s.match(/[?&]secure=[^,&]+,\s*(\d{10,13})/i);
  if (m) { const t = parseInt(m[1], 10); return t < 1e12 ? t * 1000 : t; }
  m = s.match(/[?&]secure=[^,&]+%2C(\d{10,13})/i);
  if (m) { const t = parseInt(m[1], 10); return t < 1e12 ? t * 1000 : t; }
  m = s.match(/[?&](?:expires|e|exp|valid|timestamp|ts|expire)=(\d{10,13})/i);
  if (m) { const t = parseInt(m[1], 10); return t < 1e12 ? t * 1000 : t; }
  m = s.match(/\/(\d{10,13})\//);
  if (m) { const t = parseInt(m[1], 10); return t < 1e12 ? t * 1000 : t; }
  return 0;
}
function isUrlExpired(url) {
  const exp = getUrlExpiry(url);
  if (exp === 0) return false;
  return Date.now() > (exp - URL_SAFETY_MARGIN);
}

// ═══════════════════════════════════════════════════════════
async function streamVideo(request, env, url) {
  const id = url.searchParams.get("id");
  if (!id) return new Response("ID required", { status: 400 });
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  const idx = list.findIndex(m => m.id === id);
  if (idx === -1) return new Response("Not found", { status: 404 });
  const movie = list[idx];
  let videoUrl = movie.contentUrl || "";
  const embedUrl = movie.embedUrl || "";
  const range = request.headers.get("Range");

  const makeHeaders = (ref) => {
    const h = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36",
      "Accept": "*/*",
      "Accept-Language": "en-US,en;q=0.9",
      "Referer": ref || embedUrl || "",
      "Origin": (() => { try { return new URL(ref || embedUrl || videoUrl).origin; } catch (e) { return ""; } })(),
    };
    if (range) h["Range"] = range;
    return h;
  };

  const expired = isUrlExpired(videoUrl);
  const missing = !videoUrl;
  const needsRefresh = expired || missing;

  let oldPromise = null;
  if (videoUrl) oldPromise = fetch(videoUrl, { headers: makeHeaders(), redirect: "follow" }).catch(() => null);

  let refreshPromise = null;
  if (needsRefresh && embedUrl) refreshPromise = fetchFreshFromEmbed(embedUrl).catch(() => null);

  if (oldPromise) {
    const oldRes = await oldPromise;
    if (oldRes && (oldRes.ok || oldRes.status === 206)) {
      if (refreshPromise) {
        refreshPromise.then(fresh => {
          if (fresh && fresh.contentUrl && fresh.contentUrl !== videoUrl) {
            list[idx].contentUrl = fresh.contentUrl;
            list[idx].videoUrl = fresh.contentUrl;
            if (fresh.hlsUrl) list[idx].hlsUrl = fresh.hlsUrl;
            list[idx].lastRefresh = Date.now();
            list[idx].urlExpiry = getUrlExpiry(fresh.contentUrl);
            return env.MOVIES.put("movie_list", JSON.stringify(list));
          }
        }).catch(() => {});
      }
      return buildStreamResponse(oldRes, videoUrl);
    }
  }

  if (refreshPromise) {
    const fresh = await refreshPromise;
    if (fresh && fresh.contentUrl) {
      try {
        const up2 = await fetch(fresh.contentUrl, { headers: makeHeaders(fresh.contentUrl), redirect: "follow" });
        if (up2.ok || up2.status === 206) {
          list[idx].contentUrl = fresh.contentUrl;
          list[idx].videoUrl = fresh.contentUrl;
          if (fresh.hlsUrl) list[idx].hlsUrl = fresh.hlsUrl;
          list[idx].lastRefresh = Date.now();
          list[idx].urlExpiry = getUrlExpiry(fresh.contentUrl);
          await env.MOVIES.put("movie_list", JSON.stringify(list));
          return buildStreamResponse(up2, fresh.contentUrl);
        }
      } catch (e) {}
    }
  }

  if (needsRefresh) return new Response("Link expired", { status: 410, headers: { "Access-Control-Allow-Origin": "*" } });
  return new Response("Stream error", { status: 502, headers: { "Access-Control-Allow-Origin": "*" } });
}

function buildStreamResponse(upstream, videoUrl) {
  const newHeaders = new Headers();
  newHeaders.set("Content-Type", upstream.headers.get("Content-Type") || guessContentType(videoUrl));
  const cl = upstream.headers.get("Content-Length"); if (cl) newHeaders.set("Content-Length", cl);
  const cr = upstream.headers.get("Content-Range"); if (cr) newHeaders.set("Content-Range", cr);
  newHeaders.set("Accept-Ranges", "bytes");
  newHeaders.set("Cache-Control", "public, max-age=1800");
  newHeaders.set("Access-Control-Allow-Origin", "*");
  newHeaders.set("Access-Control-Allow-Headers", "Range, Content-Type");
  newHeaders.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: newHeaders });
}
function guessContentType(url) {
  const u = (url || "").toLowerCase();
  if (u.includes(".m3u8")) return "application/vnd.apple.mpegurl";
  if (u.includes(".ts")) return "video/mp2t";
  if (u.includes(".mp4")) return "video/mp4";
  if (u.includes(".webm")) return "video/webm";
  if (u.includes(".mkv")) return "video/x-matroska";
  return "video/mp4";
}

// ═══════════════════════════════════════════════════════════
async function fetchFreshFromEmbed(embedUrl) {
  const out = { contentUrl: "", hlsUrl: "", title: "", thumbnail: "", views: 0, source: "" };
  const originRef = (() => { try { return new URL(embedUrl).origin + "/"; } catch (e) { return ""; } })();

  const isValid = (t) => t && t.length > 100 && (/setVideoUrl(?:High|Low)?\s*\(/i.test(t) || /https?:\/\/[^"'\s<>\\]+\.(?:mp4|m3u8)/i.test(t));

  const fetchers = [
    fetch("https://r.jina.ai/" + embedUrl, { headers: { "Accept": "text/plain", "X-Return-Format": "html", "User-Agent": "Mozilla/5.0" } }).then(r => r.ok ? r.text() : null).catch(() => null),
    fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(embedUrl)).then(r => r.ok ? r.text() : null).catch(() => null),
    fetch("https://corsproxy.io/?url=" + encodeURIComponent(embedUrl)).then(r => r.ok ? r.text() : null).catch(() => null),
    fetch(embedUrl, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36", "Referer": originRef, "Accept": "text/html,*/*" }, redirect: "follow" }).then(r => r.ok ? r.text() : null).catch(() => null),
  ];

  const validPromises = fetchers.map(p => p.then(t => {
    if (isValid(t)) return t;
    throw new Error("invalid");
  }));

  let text = await Promise.any(validPromises).catch(() => null);

  if (!text) {
    const all = await Promise.all(fetchers);
    text = all.find(t => t && t.length > 100) || null;
  }

  if (!text) return out;
  const links = extractVideoUrls(text);
  out.contentUrl = links.hd;
  out.hlsUrl = links.hls;
  out.source = "parallel";

  let m = text.match(/<title>([^<]+)<\/title>/i) || text.match(/"name"\s*:\s*"([^"]+)"/i);
  if (m) out.title = decodeHtml(m[1]).trim();
  m = text.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i) || text.match(/"thumbnailUrl"\s*:\s*"([^"]+)"/i);
  if (m) out.thumbnail = decodeHtml(m[1]);
  return out;
}

function extractVideoUrls(text) {
  const clean = (u) => String(u || "").replace(/\\\//g, "/").replace(/\\u0026/g, "&").replace(/\\u003d/g, "=").replace(/\\u003f/g, "?").replace(/\\u002f/g, "/").replace(/&amp;/g, "&").replace(/\\/g, "").trim();
  const pick = (patterns) => {
    for (const pat of patterns) {
      const m = text.match(pat);
      if (m && m[1]) {
        const u = clean(m[1]);
        if (/^(https?:)?\/\//i.test(u) || /^\/[^\s]+\.(mp4|m3u8)/i.test(u)) return u;
      }
    }
    return "";
  };
  const hd = pick([
    /(?:html5player\.)?setVideoUrlHigh\s*\(\s*['"]([^'"]+)['"]/i,
    /setVideoUrlHigh\s*\(\s*['"]([^'"]+)['"]/i,
    /setVideoUrl(?:Low)?\s*\(\s*['"]([^'"]+)['"]/i,
    /"(?:contentUrl|videoUrl)"\s*:\s*"([^"]+\.(?:mp4|webm)(?:\?[^" ]*)?)"/i,
    /(https?:\/\/[^"'\s<>]+\.(?:mp4|webm)(?:\?[^"'\s<>]*)?)/i,
  ]);
  const hls = pick([
    /(?:html5player\.)?setVideoHLS\s*\(\s*['"]([^'"]+)['"]/i,
    /setVideoHLS\s*\(\s*['"]([^'"]+)['"]/i,
    /"(?:hlsUrl|hls|manifestUrl)"\s*:\s*"([^"]+\.m3u8[^" ]*)"/i,
    /(https?:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*)/i
  ]);
  return { hd: hd && !/\.m3u8(?:[?#]|$)/i.test(hd) ? hd : "", hls: hls || (/\.m3u8(?:[?#]|$)/i.test(hd) ? hd : "") };
}
function extractVideoUrl(text) {
  const links = extractVideoUrls(text);
  return links.hd || "";
}
function decodeHtml(s) { return String(s).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " "); }

function deriveEmbedUrl(movie) {
  if (movie.embedUrl && /^https?:\/\//i.test(movie.embedUrl)) return movie.embedUrl;
  if (movie.videoUrl) {
    const m = String(movie.videoUrl).match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
    if (m) return m[1];
    if (/^https?:\/\//i.test(movie.videoUrl) && !/\.(mp4|m3u8)/i.test(movie.videoUrl)) return movie.videoUrl;
  }
  return "";
}

// ═══════════════════════════════════════════════════════════
async function debugEmbed(url) {
  const embedUrl = url.searchParams.get("url");
  if (!embedUrl) return json({ error: "url param required" }, 400);
  const originRef = (() => { try { return new URL(embedUrl).origin + "/"; } catch (e) { return ""; } })();
  const result = { embedUrl, attempts: [] };
  const tryOne = async (label, fn) => {
    try {
      const text = await fn();
      if (!text) return result.attempts.push({ method: label, error: "empty" });
      result.attempts.push({ method: label, length: text.length, hasSetVideo: /setVideoUrl/i.test(text), hasMp4: /\.mp4/i.test(text), extracted: extractVideoUrl(text) || null });
    } catch (e) { result.attempts.push({ method: label, error: e.message }); }
  };
  await tryOne("jina", async () => { const r = await fetch("https://r.jina.ai/" + embedUrl, { headers: { "Accept": "text/plain", "X-Return-Format": "html" } }); return r.ok ? await r.text() : null; });
  await tryOne("allorigins", async () => { const r = await fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(embedUrl)); return r.ok ? await r.text() : null; });
  await tryOne("direct", async () => { const r = await fetch(embedUrl, { headers: { "User-Agent": "Mozilla/5.0", "Referer": originRef }, redirect: "follow" }); return r.ok ? await r.text() : null; });
  return json(result);
}

// ═══════════════════════════════════════════════════════════
async function refreshMovie(request, env) {
  const auth = request.headers.get("X-Admin-Password");
  if (auth !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const b = await parseJsonBody(request);
  if (!b.id) return json({ error: "ID required" }, 400);
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  const idx = list.findIndex(m => m.id === b.id);
  if (idx === -1) return json({ error: "Not found" }, 404);
  const movie = list[idx];
  let contentUrl = "";
  let hlsUrl = "";
  let source = "";
  if (b.html && b.html.trim().length > 50) { const links = extractVideoUrls(b.html); contentUrl = links.hd; hlsUrl = links.hls; source = "html-paste"; }
  if (!contentUrl && b.videoUrl && /^https?:\/\//.test(b.videoUrl)) { contentUrl = b.videoUrl.trim(); source = "url-direct"; }
  if (!contentUrl) {
    const embedUrl = deriveEmbedUrl(movie);
    if (embedUrl) {
      try {
        const fresh = await fetchFreshFromEmbed(embedUrl);
        if (fresh.contentUrl || fresh.hlsUrl) {
          contentUrl = fresh.contentUrl || ""; hlsUrl = fresh.hlsUrl || ""; source = fresh.source || "auto";
          if (fresh.title) list[idx].title = fresh.title;
          if (fresh.thumbnail) list[idx].thumbnail = fresh.thumbnail;
        }
      } catch (e) {}
    }
  }
  if (!contentUrl && !hlsUrl) return json({ error: "লিংক পাওয়া যায়নি" }, 502);
  if (contentUrl) { list[idx].contentUrl = contentUrl; list[idx].videoUrl = contentUrl; list[idx].urlExpiry = getUrlExpiry(contentUrl); }
  if (hlsUrl) list[idx].hlsUrl = hlsUrl;
  list[idx].lastRefresh = Date.now();
  await env.MOVIES.put("movie_list", JSON.stringify(list));
  return json({ success: true, movie: list[idx], source: source, contentUrl: contentUrl });
}

async function refreshAll(request, env) {
  const auth = request.headers.get("X-Admin-Password");
  if (auth !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  return json({ success: true, ...(await autoRefreshAll(env, true)) });
}

async function autoRefreshAll(env, verbose = false) {
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  let ok = 0, fail = 0, skipped = 0;
  const failures = [];
  for (let i = 0; i < list.length; i++) {
    const movie = list[i];
    const videoUrl = movie.contentUrl || "";
    const expired = isUrlExpired(videoUrl);
    const stale = (Date.now() - (movie.lastRefresh || 0)) > CACHE_TTL;
    if (!verbose && videoUrl && !expired && !stale && movie.hlsUrl) { skipped++; continue; }
    const embedUrl = deriveEmbedUrl(movie);
    if (!embedUrl) { fail++; if (verbose) failures.push({ id: movie.id, title: movie.title, reason: "no embedUrl" }); }
    else {
      try {
        const fresh = await fetchFreshFromEmbed(embedUrl);
        if (fresh.contentUrl || fresh.hlsUrl) {
          if (fresh.contentUrl) { movie.contentUrl = fresh.contentUrl; movie.videoUrl = fresh.contentUrl; movie.urlExpiry = getUrlExpiry(fresh.contentUrl); }
          if (fresh.hlsUrl) movie.hlsUrl = fresh.hlsUrl;
          if (fresh.title) movie.title = fresh.title;
          if (fresh.thumbnail) movie.thumbnail = fresh.thumbnail;
          movie.lastRefresh = Date.now();
          ok++;
        } else { fail++; if (verbose) failures.push({ id: movie.id, title: movie.title, reason: "no URL" }); }
      } catch (e) { fail++; if (verbose) failures.push({ id: movie.id, title: movie.title, reason: e.message }); }
    }
    if ((i + 1) % 5 === 0 || i === list.length - 1) await env.MOVIES.put("movie_list", JSON.stringify(list));
    await new Promise(r => setTimeout(r, 1200));
  }
  return { ok, fail, skipped, failures };
}

async function bulkUpdateLinks(request, env) {
  const auth = request.headers.get("X-Admin-Password");
  if (auth !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const b = await parseJsonBody(request);
  if (!b.updates || !Array.isArray(b.updates)) return json({ error: "updates required" }, 400);
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  let ok = 0, fail = 0;
  for (const upd of b.updates) {
    const idx = list.findIndex(m => m.id === upd.id);
    if (idx === -1) { fail++; continue; }
    let contentUrl = "", hlsUrl = "";
    if (upd.html && upd.html.trim().length > 50) { const links = extractVideoUrls(upd.html); contentUrl = links.hd; hlsUrl = links.hls; }
    if (!contentUrl && upd.videoUrl && /^https?:\/\//.test(upd.videoUrl)) contentUrl = upd.videoUrl.trim();
    if (!contentUrl && !hlsUrl) { fail++; continue; }
    if (contentUrl) { list[idx].contentUrl = contentUrl; list[idx].videoUrl = contentUrl; list[idx].urlExpiry = getUrlExpiry(contentUrl); }
    if (hlsUrl) list[idx].hlsUrl = hlsUrl;
    list[idx].lastRefresh = Date.now();
    ok++;
  }
  await env.MOVIES.put("movie_list", JSON.stringify(list));
  return json({ success: true, ok, fail });
}

async function silentRefresh(request, env) {
  try {
    const b = await parseJsonBody(request);
    if (!b.id || (!b.videoUrl && !b.hlsUrl)) return json({ ok: false }, 400);
    const url = String(b.videoUrl || "").trim();
    const hls = String(b.hlsUrl || "").trim();
    if (url && !/^https?:\/\//i.test(url)) return json({ ok: false }, 400);
    if (hls && (!/^https?:\/\//i.test(hls) || !/\.m3u8(?:[?#]|$)/i.test(hls))) return json({ ok: false }, 400);
    if (url.length > 3000) return json({ ok: false }, 400);
    if (url && !/\.(mp4|webm)/i.test(url) && !/[?&]secure=/i.test(url)) return json({ ok: false }, 400);
    const raw = await env.MOVIES.get("movie_list");
    const list = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(m => m.id === b.id);
    if (idx === -1) return json({ ok: false }, 404);
    const movie = list[idx];
    const now = Date.now();
    const expired = isUrlExpired(movie.contentUrl);
    const missing = !movie.contentUrl;
    const tooRecent = (now - (movie.lastRefresh || 0)) < 30000;
    if (!expired && !missing && !hls) return json({ ok: true, cached: true });
    if (tooRecent && !hls) return json({ ok: true, recent: true });
    if (url) { list[idx].contentUrl = url; list[idx].videoUrl = url; }
    if (hls) list[idx].hlsUrl = hls;
    if (url) list[idx].urlExpiry = getUrlExpiry(url);
    list[idx].lastRefresh = now;
    await env.MOVIES.put("movie_list", JSON.stringify(list));
    return json({ ok: true });
  } catch (e) { return json({ ok: false }, 500); }
}

async function autoContent(request, env) {
  try {
    const b = await parseJsonBody(request);
    if (!b.id) return json({ error: "ID required" }, 400);
    const raw = await env.MOVIES.get("movie_list");
    const list = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(m => m.id === b.id);
    if (idx === -1) return json({ error: "Not found" }, 404);
    const movie = list[idx];
    const force = b.forceRefresh === true;
    const now = Date.now();
    const expired = isUrlExpired(movie.contentUrl);
    const fresh = (now - (movie.lastRefresh || 0)) < CACHE_TTL;
    if (!force && movie.contentUrl && fresh && !expired) return json({ success: true, contentUrl: movie.contentUrl, hlsUrl: movie.hlsUrl || "", cached: true });
    const embedUrl = deriveEmbedUrl(movie);
    if (!embedUrl) return json({ error: "No embedUrl" }, 400);
    const freshData = await fetchFreshFromEmbed(embedUrl);
    if (freshData.contentUrl || freshData.hlsUrl) {
      if (freshData.contentUrl) { list[idx].contentUrl = freshData.contentUrl; list[idx].videoUrl = freshData.contentUrl; }
      if (freshData.hlsUrl) list[idx].hlsUrl = freshData.hlsUrl;
      list[idx].lastRefresh = now;
      list[idx].urlExpiry = getUrlExpiry(freshData.contentUrl);
      await env.MOVIES.put("movie_list", JSON.stringify(list));
      return json({ success: true, contentUrl: freshData.contentUrl, hlsUrl: freshData.hlsUrl || "" });
    }
    if (movie.contentUrl && !expired) return json({ success: true, contentUrl: movie.contentUrl, stale: true });
    return json({ error: "লিংক পাওয়া যায়নি" }, 502);
  } catch (e) { return json({ error: e.message }, 500); }
}

async function fetchSourceData(request) {
  try {
    const body = await parseJsonBody(request);
    const targetUrl = body.url;
    if (!targetUrl) return json({ error: "URL required" }, 400);
    const fresh = await fetchFreshFromEmbed(targetUrl);
    let embedUrl = "";
    let text = "";
    try {
      const j = await fetch("https://r.jina.ai/" + targetUrl, { headers: { "Accept": "text/plain", "X-Return-Format": "html" } });
      if (j.ok) text = await j.text();
    } catch (e) {}
    const iframes = text.match(/<iframe[\s\S]*?>/gi) || [];
    for (let i = 0; i < iframes.length; i++) {
      const sm = iframes[i].match(/src\s*=\s*["']([^"']+)["']/i);
      if (sm && /embedframe|embed\/|player\//i.test(sm[1])) { embedUrl = sm[1]; break; }
    }
    if (embedUrl) embedUrl = embedUrl.replace(/&amp;/g, "&");
    let videoId = "";
    if (embedUrl) { const em = embedUrl.match(/\/([a-zA-Z0-9\-]+)\/?$/); if (em) videoId = em[1]; }
    if (!fresh.contentUrl && !embedUrl) return json({ error: "লিংক পাওয়া যায়নি" }, 400);
    return json({ success: true, data: { title: fresh.title, id: videoId, thumbnail: fresh.thumbnail, contentUrl: fresh.contentUrl, hlsUrl: fresh.hlsUrl || "", embedUrl: embedUrl, videoUrl: fresh.contentUrl || embedUrl } });
  } catch (err) { return json({ error: "Failed: " + err.message }, 500); }
}

function extractSrc(input) {
  if (!input) return "";
  const s = input.trim();
  const m1 = s.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i); if (m1) return m1[1];
  if (/^https?:\/\/\S+$/i.test(s)) return s;
  const m2 = s.match(/https?:\/\/[^\s"'<>]+/i); if (m2) return m2[0];
  return s;
}
function autoThumb(url) {
  if (!url) return "";
  const yt = url.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return "https://img.youtube.com/vi/" + yt[1] + "/maxresdefault.jpg";
  return "";
}
function hashString(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function json(d, s) { return new Response(JSON.stringify(d), { status: s || 200, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" } }); }
function html(s) { return new Response(s, { headers: { "Content-Type": "text/html; charset=utf-8" } }); }

async function listMovies(env, url) {
  const page = parseInt(url.searchParams.get("page") || "1");
  const search = (url.searchParams.get("search") || "").toLowerCase().trim();
  const seed = url.searchParams.get("seed") || "";
  const watchedParam = url.searchParams.get("watched") || "";
  const noShuffle = url.searchParams.get("noshuffle") === "1";
  const raw = await env.MOVIES.get("movie_list");
  let list = raw ? JSON.parse(raw) : [];
  const watchedSet = new Set(watchedParam.split(",").map(x => x.trim()).filter(Boolean));
  if (search) list = list.filter(m => m.title.toLowerCase().includes(search));
  if (!noShuffle) {
    const scored = list.map(m => ({ movie: m, watched: watchedSet.has(String(m.id)) ? 1 : 0, hash: hashString(String(m.id) + "|" + seed) }));
    scored.sort((a, b) => { if (a.watched !== b.watched) return a.watched - b.watched; if (a.hash !== b.hash) return a.hash - b.hash; return String(a.movie.id).localeCompare(String(b.movie.id)); });
    list = scored.map(x => x.movie);
  }
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  return json({ items: list.slice(start, start + PAGE_SIZE), page, totalPages: pages, total });
}

async function addMovie(request, env) {
  const auth = request.headers.get("X-Admin-Password");
  if (auth !== ADMIN_PASSWORD) return json({ error: "Unauthorized — আবার লগইন করুন" }, 401);
  const b = await parseJsonBody(request);
  if (!b.title || (!b.videoUrl && !b.contentUrl && !b.embedUrl)) return json({ error: "Title ও URL দরকার" }, 400);
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  const embedUrl = (b.embedUrl || extractSrc(b.videoUrl || "")).trim();
  const contentUrl = (b.contentUrl || "").trim();
  const vurl = contentUrl || embedUrl;
  const norm = (u) => { if (!u) return ""; try { const p = new URL(String(u)); return p.origin + p.pathname.replace(/\/+$/, ""); } catch (e) { return String(u).replace(/[?#].*$/, ""); } };
  for (const e of list) {
    if (b.videoId && e.id === b.videoId) return json({ error: "এই ভিডিও আগেই আছে!" }, 400);
    if (embedUrl && norm(e.embedUrl) === norm(embedUrl)) return json({ error: "এই ভিডিও আগেই আছে!" }, 400);
  }
  let thumb = (b.thumbnail || "").trim();
  if (!thumb) thumb = autoThumb(embedUrl || vurl);
  const previewUrl = derivePreviewUrl(thumb, b.previewUrl);
  const movie = {
    id: b.videoId || crypto.randomUUID(),
    title: b.title.trim(), videoUrl: vurl.trim(), embedUrl: embedUrl.trim(), contentUrl: contentUrl.trim(),
    thumbnail: thumb,
    hlsUrl: (b.hlsUrl && /^https?:\/\//i.test(String(b.hlsUrl)) && /\.m3u8(?:[?#]|$)/i.test(String(b.hlsUrl))) ? String(b.hlsUrl).trim() : "",
    previewUrl: previewUrl,
    createdAt: Date.now(), lastRefresh: contentUrl ? Date.now() : 0,
    urlExpiry: getUrlExpiry(contentUrl), views: b.views || (Math.floor(Math.random() * 4500) + 500)
  };
  list.push(movie);
  await env.MOVIES.put("movie_list", JSON.stringify(list));
  return json({ success: true, movie });
}

async function updateMovie(request, env) {
  const auth = request.headers.get("X-Admin-Password");
  if (auth !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const b = await parseJsonBody(request);
  if (!b.id) return json({ error: "ID required" }, 400);
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  const i = list.findIndex(m => m.id === b.id);
  if (i === -1) return json({ error: "Not found" }, 404);
  if (b.title) list[i].title = b.title.trim();
  if (b.videoUrl) list[i].embedUrl = extractSrc(b.videoUrl).trim();
  if (b.hlsUrl !== undefined && /^https?:\/\//i.test(String(b.hlsUrl || "")) && /\.m3u8(?:[?#]|$)/i.test(String(b.hlsUrl))) list[i].hlsUrl = String(b.hlsUrl).trim();
  if (b.contentUrl !== undefined) {
    list[i].contentUrl = b.contentUrl;
    list[i].videoUrl = b.contentUrl || list[i].embedUrl;
    list[i].urlExpiry = getUrlExpiry(b.contentUrl);
    list[i].lastRefresh = Date.now();
  }
  if (b.embedUrl) list[i].embedUrl = b.embedUrl.trim();
  if (b.thumbnail) list[i].thumbnail = b.thumbnail.trim();
  if (b.previewUrl !== undefined) {
    list[i].previewUrl = String(b.previewUrl || "").trim();
  } else if (b.thumbnail) {
    list[i].previewUrl = derivePreviewUrl(b.thumbnail.trim(), "");
  }
  await env.MOVIES.put("movie_list", JSON.stringify(list));
  return json({ success: true });
}

async function deleteMovie(request, env, path) {
  const auth = request.headers.get("X-Admin-Password");
  if (auth !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const id = decodeURIComponent(path.split("/").pop());
  const raw = await env.MOVIES.get("movie_list");
  let list = raw ? JSON.parse(raw) : [];
  list = list.filter(m => m.id !== id);
  await env.MOVIES.put("movie_list", JSON.stringify(list));
  return json({ success: true });
}

async function login(request) {
  const b = await parseJsonBody(request);
  if (b.password === ADMIN_PASSWORD) return json({ success: true, token: ADMIN_PASSWORD });
  return json({ error: "ভুল পাসওয়ার্ড" }, 401);
}
async function checkAuth(request) {
  const a = request.headers.get("X-Admin-Password");
  if (a === ADMIN_PASSWORD) return json({ valid: true });
  return json({ valid: false }, 401);
}
async function getHomeMode(env) { return json({ hidden: (await env.MOVIES.get("home_hidden")) === "1" }); }
async function saveHomeMode(request, env) {
  if (request.headers.get("X-Admin-Password") !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const b = await parseJsonBody(request);
  await env.MOVIES.put("home_hidden", b.hidden ? "1" : "0");
  return json({ success: true, hidden: !!b.hidden });
}
async function getAds(env) {
  let cfg = {};
  try { cfg = JSON.parse((await env.MOVIES.get("ads_config")) || "{}"); } catch (e) {}
  const legacy = (await env.MOVIES.get("ads_code")) || "";
  return json({ top: cfg.top || legacy, middle: cfg.middle || "", footer: cfg.footer || legacy, sponsor: cfg.sponsor || "", code: legacy });
}
async function saveAds(request, env) {
  if (request.headers.get("X-Admin-Password") !== ADMIN_PASSWORD) return json({ error: "Unauthorized — আবার লগইন করুন" }, 401);
  const b = await parseJsonBody(request);
  const cfg = {
    top: String(b.top || ""),
    middle: String(b.middle || ""),
    footer: String(b.footer || ""),
    sponsor: String(b.sponsor || "")
  };
  await env.MOVIES.put("ads_config", JSON.stringify(cfg));
  if (b.code !== undefined) await env.MOVIES.put("ads_code", String(b.code || ""));
  return json({ success: true });
}
async function getIntervalLink(env) {
  return json({ url: (await env.MOVIES.get("interval_link")) || "", seconds: parseInt((await env.MOVIES.get("interval_seconds")) || "60"), firstDelay: parseInt((await env.MOVIES.get("interval_first_delay")) || "15") });
}
async function saveIntervalLink(request, env) {
  if (request.headers.get("X-Admin-Password") !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const b = await parseJsonBody(request);
  await env.MOVIES.put("interval_link", b.url || "");
  if (b.seconds !== undefined) await env.MOVIES.put("interval_seconds", String(b.seconds));
  if (b.firstDelay !== undefined) await env.MOVIES.put("interval_first_delay", String(b.firstDelay));
  return json({ success: true });
}
async function getAdFrame(env) {
  return json({ url: (await env.MOVIES.get("ad_frame_url")) || "" });
}
async function saveAdFrame(request, env) {
  if (request.headers.get("X-Admin-Password") !== ADMIN_PASSWORD) return json({ error: "Unauthorized" }, 401);
  const b = await parseJsonBody(request);
  await env.MOVIES.put("ad_frame_url", b.url || "");
  return json({ success: true });
}

async function getSingleMovie(env, url) {
  const id = url.searchParams.get("id");
  if (!id) return json({ error: "ID required" }, 400);
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  const movie = list.find(m => m.id === id);
  if (!movie) return json({ error: "Not found" }, 404);
  return json({ success: true, movie });
}
function titleSimilarity(a, b) {
  const words = value => String(value || "").toLowerCase()
    .normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
    .split(/\s+/).filter(w => w.length > 1);
  const A = new Set(words(a)), B = new Set(words(b));
  if (!A.size || !B.size) return 0;
  let common = 0; for (const w of A) if (B.has(w)) common++;
  return common / Math.max(A.size, B.size);
}
async function getRelatedMovies(env, url) {
  const id = url.searchParams.get("id");
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  const current = list.find(m => String(m.id) === String(id));
  if (!current) return json({ items: [] });
  const currentWords = new Set(String(current.title || "").toLowerCase()
    .normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
    .split(/\s+/).filter(w => w.length > 1));
  const ranked = list.filter(m => m && String(m.id) !== String(id) && m.title)
    .map(m => {
      const words = new Set(String(m.title || "").toLowerCase()
        .normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
        .split(/\s+/).filter(w => w.length > 1));
      let common = 0;
      for (const word of currentWords) if (words.has(word)) common++;
      return { movie: m, common, score: titleSimilarity(current.title, m.title) };
    })
    .filter(x => x.common >= 1)
    .sort((a, b) => b.common - a.common || b.score - a.score)
    .map(x => x.movie);
  return json({ items: ranked });
}
async function getTrendingMovies(env) {
  const raw = await env.MOVIES.get("movie_list");
  const list = raw ? JSON.parse(raw) : [];
  for (let m of list) if (!m.views) m.views = Math.floor(Math.random() * 4500) + 500;
  const sorted = list.map(m => ({ m, score: (m.views || 0) + Math.random() * 500 })).sort((a, b) => b.score - a.score).slice(0, 8).map(x => x.m);
  return json({ items: sorted });
}
async function trackView(request, env) {
  try {
    const b = await parseJsonBody(request);
    const raw = await env.MOVIES.get("movie_list");
    const list = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(m => m.id === b.id);
    if (idx === -1) return json({ error: "Not found" }, 404);
    if (!list[idx].views) list[idx].views = Math.floor(Math.random() * 4500) + 500;
    list[idx].views += Math.floor(Math.random() * 8) + 1;
    await env.MOVIES.put("movie_list", JSON.stringify(list));
    return json({ success: true, views: list[idx].views });
  } catch (e) { return json({ error: e.message }, 500); }
}

// ═══════════════════════════════════════════════════════════
// 🔐 Admin Page (with Safe JSON Parser + Clear Error Display)
// ═══════════════════════════════════════════════════════════
function adminPage() {
  const P = [];
  P.push('<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin</title>');
  P.push('<style>');
  P.push('*{margin:0;padding:0;box-sizing:border-box}');
  P.push('body{font-family:system-ui,sans-serif;background:#0f0f0f;color:#eee;min-height:100vh}');
  P.push('header{background:#1a1a1a;padding:16px 24px;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #ff0040}');
  P.push('header h1{color:#ff0040;font-size:22px}header a{color:#eee;text-decoration:none;padding:8px 14px;background:#333;border-radius:6px;font-size:14px}');
  P.push('.wrap{max-width:1000px;margin:30px auto;padding:0 20px}');
  P.push('.card{background:#1c1c1c;border-radius:12px;padding:24px;margin-bottom:20px}');
  P.push('.card h2{color:#ff0040;margin-bottom:16px;font-size:18px}');
  P.push('label{display:block;margin-top:12px;font-size:14px;color:#aaa}');
  P.push('input,textarea{width:100%;padding:12px;margin-top:6px;background:#111;border:1px solid #333;border-radius:6px;color:#eee;font-size:15px;font-family:inherit}');
  P.push('textarea{resize:vertical;min-height:100px;font-family:monospace;font-size:13px}');
  P.push('input:focus,textarea:focus{outline:none;border-color:#ff0040}');
  P.push('button.primary{background:#ff0040;color:#fff;border:none;padding:12px 24px;border-radius:6px;cursor:pointer;font-weight:600;margin-top:20px;font-size:15px}');
  P.push('button.danger{background:#c00}button.small{padding:6px 12px;font-size:12px;margin:0}');
  P.push('.item{display:flex;justify-content:space-between;align-items:center;padding:12px;background:#111;border-radius:6px;margin-bottom:8px;gap:12px;flex-wrap:wrap}');
  P.push('.item .info{flex:1;min-width:200px;display:flex;gap:12px;align-items:center}');
  P.push('.item .mini{width:70px;height:44px;border-radius:4px;flex-shrink:0;background:#333 center/cover no-repeat;position:relative;overflow:hidden}');
  P.push('.item .mini .pv{position:absolute;top:2px;right:2px;background:#9c27b0;color:#fff;font-size:9px;padding:1px 4px;border-radius:3px;font-weight:bold}');
  P.push('.item h4{font-size:14px;word-break:break-word}.item .stats{font-size:12px;color:#888;margin-top:2px}');
  P.push('.acts{display:flex;gap:6px;flex-wrap:wrap}');
  P.push('.msg{padding:10px;border-radius:6px;margin-top:12px;display:none;line-height:1.6;word-break:break-word}');
  P.push('.msg.show{display:block}.msg.ok{background:#164d2c;color:#b6ffb6}.msg.err{background:#4d1616;color:#ffb6b6}');
  P.push('.hidden{display:none}#login{max-width:400px;margin:100px auto}');
  P.push('.hint{font-size:12px;color:#888;margin-top:4px;line-height:1.6}');
  P.push('.tabs{display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap}');
  P.push('.tabs button{padding:10px 20px;background:#1c1c1c;color:#eee;border:1px solid #333;border-radius:6px;cursor:pointer;font-size:14px;font-weight:600}');
  P.push('.tabs button.active{background:#ff0040;border-color:#ff0040}');
  P.push('.paste-box{background:#1a2a3a;border:1px dashed #00c853;padding:15px;border-radius:8px;margin-bottom:20px}');
  P.push('.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}');
  P.push('.toast{position:fixed;top:20px;right:20px;background:#00c853;color:#fff;padding:15px 20px;border-radius:8px;z-index:9999;font-weight:bold;box-shadow:0 4px 20px rgba(0,0,0,.5);display:none}');
  P.push('.toast.err{background:#c00}.toast.show{display:block}');
  P.push('@media(max-width:600px){.row{grid-template-columns:1fr}}');
  P.push('</style></head><body>');
  P.push('<header><h1>Admin Panel</h1><a href="/">Home</a></header>');
  P.push('<div class="toast" id="toast"></div>');
  P.push('<div class="wrap">');
  P.push('<div id="login" class="card"><h2>Login</h2><label>Password</label><input type="password" id="pwd"><button class="primary" id="loginBtn">Login</button><div id="lm" class="msg"></div></div>');
  P.push('<div id="content" class="hidden">');
  P.push('<div class="tabs">');
  P.push('<button id="t1" class="active" data-tab="m">🎬 Movies</button>');
  P.push('<button id="t2" data-tab="ad">📢 Ad</button>');
  P.push('<button id="t3" data-tab="il">⏱️ Interval</button>');
  P.push('<button id="t5" data-tab="hm">🏠 Home On/Off</button>');
  P.push('</div>');
  P.push('<div id="tm">');
  P.push('<div class="card paste-box"><h2 style="color:#00c853;margin-bottom:10px">📋 Paste View Source</h2><textarea id="viewSource" placeholder="Paste View Source here..." style="min-height:120px"></textarea><button class="primary" style="background:#00c853;margin-top:10px" id="parseSourceBtn">🔍 Extract & Fill</button><div id="psm" class="msg" style="margin-top:10px"></div></div>');
  P.push('<div class="card"><h2 id="ft">Add / Edit Movie</h2><input type="hidden" id="eid"><input type="hidden" id="videoIdField">');
  P.push('<label>Title</label><input type="text" id="title">');
  P.push('<label>Embed URL</label><input type="text" id="embedUrl">');
  P.push('<label>HD Video URL</label><input type="text" id="contentUrl">');
  P.push('<label>HLS.m3u8 URL</label><input type="text" id="hlsUrl">');
  P.push('<label>Thumbnail URL</label><input type="text" id="thumb" oninput="autoFillPreview()">');
  P.push('<label>Preview Video URL</label><input type="text" id="previewUrl">');
  P.push('<label>Video URL / Embed</label><textarea id="vurl"></textarea>');
  P.push('<button class="primary" id="sb">Add Movie</button><button class="primary hidden" style="background:#333" id="cb" type="button">Cancel</button><div id="am" class="msg"></div></div>');
  P.push('<div class="card"><h2>All Movies</h2><div id="list"></div></div>');
  P.push('</div>');
  P.push('<div id="tad" class="hidden">');
  P.push('<div class="card"><h2>📢 Ad Slots</h2>');
  P.push('<label>Top Ad</label><textarea id="adTopCode"></textarea>');
  P.push('<label>Middle Ad</label><textarea id="adMiddleCode"></textarea>');
  P.push('<label>Footer Ad</label><textarea id="adFooterCode"></textarea>');
  P.push('<label>Sponsor Ad</label><textarea id="adSponsorCode"></textarea>');
  P.push('<button class="primary" id="adsSaveBtn">Save Ads</button><div id="adm" class="msg"></div></div>');
  P.push('<div class="card"><h2>🖼️ Ad Frame URL</h2><label>Iframe URL</label><input type="text" id="adFrameUrl"><button class="primary" id="adFrameSaveBtn">Save</button><div id="afm" class="msg"></div></div>');
  P.push('</div>');
  P.push('<div id="til" class="hidden"><div class="card"><h2>⏱️ Interval Link</h2><label>URL</label><input type="text" id="intervalLinkInput"><div class="row"><div><label>First Delay (sec)</label><input type="number" id="intervalFirstDelayInput" value="15" min="0"></div><div><label>Interval (sec)</label><input type="number" id="intervalSecondsInput" value="60" min="5"></div></div><button class="primary" id="intervalLinkSaveBtn">Save</button><div id="ilm" class="msg"></div></div></div>');
  P.push('<div id="thm" class="hidden"><div class="card"><h2>🏠 Home Content Switch</h2><label style="display:flex;align-items:center;gap:12px;color:#eee"><input type="checkbox" id="homeHiddenToggle" style="width:auto"> Hide Home Content (Coming Soon)</label><button class="primary" id="homeModeSaveBtn">Save</button><div id="hmm" class="msg"></div></div></div>');
  P.push('<button class="primary danger" id="logoutBtn">Logout</button>');
  P.push('</div></div>');

  P.push('<script>');
  P.push('var token=localStorage.getItem("admin_token")||"";');
  P.push('function $(i){return document.getElementById(i)}');
  P.push('function esc(s){return String(s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}');
  P.push('function fmt(n){n=parseInt(n)||0;if(n>=1e6)return(n/1e6).toFixed(1)+"M";if(n>=1e3)return(n/1e3).toFixed(1)+"K";return n}');
  P.push('function toast(msg,type){var t=$("toast");t.textContent=msg;t.className="toast show"+(type==="err"?" err":"");setTimeout(function(){t.classList.remove("show")},2500)}');
  P.push('function derivePreview(thumb){if(!thumb)return "";var m=thumb.match(/^(.*\\/)[^\\/]+\\.(?:jpg|jpeg|png|webp)$/i);return m?m[1]+"preview.mp4":""}');
  P.push('function autoFillPreview(){var thumb=$("thumb").value.trim();var pv=$("previewUrl");if(!thumb)return;var auto=derivePreview(thumb);if(auto&&!pv.dataset.userEdited){pv.value=auto}}');

  P.push('async function readJsonSafe(r){');
  P.push('  var txt=await r.text();');
  P.push('  try{return {ok:r.ok,status:r.status,data:JSON.parse(txt),raw:txt}}');
  P.push('  catch(e){return {ok:false,status:r.status,data:null,raw:txt,parseError:"Server HTML/Non-JSON response (HTTP "+r.status+")"}}');
  P.push('}');

  P.push('async function apiPost(url,body,auth){');
  P.push('  var hdr={"Content-Type":"application/json"};');
  P.push('  if(auth)hdr["X-Admin-Password"]=token;');
  P.push('  var r=await fetch(url,{method:"POST",headers:hdr,body:JSON.stringify(body)});');
  P.push('  return readJsonSafe(r);');
  P.push('}');

  P.push('window.addEventListener("DOMContentLoaded",function(){');
  P.push(' $("loginBtn").onclick=doLogin;');
  P.push(' $("sb").onclick=saveMovie;');
  P.push(' $("cb").onclick=reset;');
  P.push(' $("logoutBtn").onclick=logout;');
  P.push(' $("adsSaveBtn").onclick=saveAds;');
  P.push(' $("adFrameSaveBtn").onclick=saveAdFrame;');
  P.push(' $("homeModeSaveBtn").onclick=saveHomeMode;');
  P.push(' $("intervalLinkSaveBtn").onclick=saveIntervalLink;');
  P.push(' $("parseSourceBtn").onclick=parseViewSource;');
  P.push(' document.querySelectorAll("[data-tab]").forEach(function(b){b.onclick=function(){tab(b.getAttribute("data-tab"))}});');
  P.push(' var pvEl=$("previewUrl");if(pvEl){pvEl.addEventListener("input",function(){pvEl.dataset.userEdited="1"})}');
  P.push(' if(token)verify().then(function(ok){if(ok)show()});');
  P.push('});');

  P.push('async function verify(){try{var r=await fetch("/api/check-auth",{headers:{"X-Admin-Password":token}});return r.ok}catch(e){return false}}');
  P.push('async function doLogin(){var pwd=$("pwd").value;var m=$("lm");try{var res=await apiPost("/api/login",{password:pwd},false);if(res.ok&&res.data&&res.data.success){token=res.data.token;localStorage.setItem("admin_token",token);show()}else{m.textContent=(res.data&&res.data.error)||res.parseError||"Login failed";m.className="msg err show"}}catch(e){m.textContent="Error: "+e.message;m.className="msg err show"}}');
  P.push('function show(){$("login").classList.add("hidden");$("content").classList.remove("hidden");loadList();loadAds();loadIntervalLink();loadAdFrame();loadHomeMode()}');
  P.push('function logout(){localStorage.removeItem("admin_token");location.reload()}');
  P.push('function tab(n){["tm","tad","til","thm"].forEach(function(x){var e=$(x);if(e)e.classList.add("hidden")});["t1","t2","t3","t5"].forEach(function(x){var e=$(x);if(e)e.classList.remove("active")});if(n==="m"){$("tm").classList.remove("hidden");$("t1").classList.add("active")}if(n==="ad"){$("tad").classList.remove("hidden");$("t2").classList.add("active")}if(n==="il"){$("til").classList.remove("hidden");$("t3").classList.add("active")}if(n==="hm"){$("thm").classList.remove("hidden");$("t5").classList.add("active")}}');
  P.push('function reset(){$("eid").value="";$("title").value="";$("vurl").value="";$("thumb").value="";$("previewUrl").value="";$("videoIdField").value="";$("embedUrl").value="";$("contentUrl").value="";$("hlsUrl").value="";$("ft").textContent="Add / Edit Movie";$("sb").textContent="Add Movie";$("cb").classList.add("hidden");$("previewUrl").dataset.userEdited=""}');

  P.push('function parseViewSource(){var text=$("viewSource").value||"";var m=$("psm");if(!text.trim()){m.textContent="Paste source first";m.className="msg err show";return}var tm=text.match(/<meta[^>]*property=["\\\']og:title["\\\'][^>]*content=["\\\']([^"\\\']+)["\\\']/i)||text.match(/<title>([^<]+)<\\/title>/i);if(tm)$("title").value=tm[1].trim();var em=text.match(/<iframe[^>]*src=["\\\']([^"\\\']+)["\\\']/i);if(em)$("embedUrl").value=em[1].replace(/&amp;/g,"&");var mp=text.match(/(https?:\\/\\/[^"\\x27\\s<>]+\\.mp4[^"\\x27\\s<>]*)/i);if(mp)$("contentUrl").value=mp[1].replace(/&amp;/g,"&");var hls=text.match(/(https?:\\/\\/[^"\\x27\\s<>]+\\.m3u8[^"\\x27\\s<>]*)/i);if(hls)$("hlsUrl").value=hls[1].replace(/&amp;/g,"&");var th=text.match(/"thumbnailUrl"\\s*:\\s*"([^"]+)"/i);if(th){$("thumb").value=th[1].replace(/&amp;/g,"&");autoFillPreview()}m.textContent="Parsed";m.className="msg ok show"}');

  P.push('async function saveMovie(){');
  P.push('  var eid=$("eid").value;var title=$("title").value.trim();var embedUrl=$("embedUrl").value.trim();');
  P.push('  var contentUrl=$("contentUrl").value.trim();var hlsUrl=$("hlsUrl").value.trim();var thumb=$("thumb").value.trim();');
  P.push('  var previewUrl=$("previewUrl").value.trim();var vurl=$("vurl").value.trim();var vid=$("videoIdField").value.trim();var m=$("am");');
  P.push('  if(!title||(!vurl&&!contentUrl&&!embedUrl)){m.textContent="Title ও URL দরকার";m.className="msg err show";return}');
  P.push('  var u=eid?"/api/movies/update":"/api/movies";');
  P.push('  var body={title:title,embedUrl:embedUrl,contentUrl:contentUrl,hlsUrl:hlsUrl,thumbnail:thumb,previewUrl:previewUrl,videoUrl:vurl};');
  P.push('  if(eid)body.id=eid;if(!eid&&vid)body.videoId=vid;');
  P.push('  try{var res=await apiPost(u,body,true);');
  P.push('    if(res.ok){m.textContent=eid?"Updated":"Added";m.className="msg ok show";reset();loadList();setTimeout(function(){m.classList.remove("show")},2500)}');
  P.push('    else{m.textContent=(res.data&&res.data.error)||res.parseError||"Failed (HTTP "+res.status+")";m.className="msg err show"}');
  P.push('  }catch(e){m.textContent="Error: "+e.message;m.className="msg err show"}');
  P.push('}');

  P.push('async function saveAds(){');
  P.push('  var body={top:$("adTopCode").value,middle:$("adMiddleCode").value,footer:$("adFooterCode").value,sponsor:$("adSponsorCode").value};var m=$("adm");');
  P.push('  try{var res=await apiPost("/api/ads",body,true);');
  P.push('    if(res.ok){m.textContent="Saved";m.className="msg ok show";setTimeout(function(){m.classList.remove("show")},2500)}');
  P.push('    else{m.textContent=(res.data&&res.data.error)||res.parseError||"Failed (HTTP "+res.status+")";m.className="msg err show"}');
  P.push('  }catch(e){m.textContent="Error: "+e.message;m.className="msg err show"}');
  P.push('}');

  P.push('async function saveAdFrame(){var u=$("adFrameUrl").value.trim();var m=$("afm");try{var res=await apiPost("/api/ad-frame",{url:u},true);if(res.ok){m.textContent="✅ Saved";m.className="msg ok show"}else{m.textContent=(res.data&&res.data.error)||res.parseError||"Failed";m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},2500)}catch(e){m.textContent=e.message;m.className="msg err show"}}');
  P.push('async function saveIntervalLink(){var u=$("intervalLinkInput").value.trim();var s=parseInt($("intervalSecondsInput").value)||60;var f=parseInt($("intervalFirstDelayInput").value)||15;var m=$("ilm");if(s<5){m.textContent="Min 5s";m.className="msg err show";return}try{var res=await apiPost("/api/interval-link",{url:u,seconds:s,firstDelay:f},true);if(res.ok){m.textContent="✅ Saved";m.className="msg ok show"}else{m.textContent=(res.data&&res.data.error)||res.parseError||"Failed";m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},3000)}catch(e){m.textContent=e.message;m.className="msg err show"}}');
  P.push('async function saveHomeMode(){var hidden=$("homeHiddenToggle").checked,m=$("hmm");try{var res=await apiPost("/api/home-mode",{hidden:hidden},true);if(res.ok){m.textContent=hidden?"✅ Home content hidden":"✅ Home content visible";m.className="msg ok show"}else{m.textContent=(res.data&&res.data.error)||res.parseError||"Failed";m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},3000)}catch(e){m.textContent=e.message;m.className="msg err show"}}');

  P.push('async function loadList(){var pg=1,all=[];while(true){var r=await fetch("/api/movies?page="+pg+"&noshuffle=1");var res=await readJsonSafe(r);if(!res.ok||!res.data)break;all=all.concat(res.data.items||[]);if(pg>=(res.data.totalPages||1))break;pg++}var el=$("list");if(!all.length){el.innerHTML=\'<p style="color:#666">No movies</p>\';return}el.innerHTML=\'<div style="font-size:14px;color:#888;margin-bottom:10px">Total: \'+all.length+\'</div>\';all.forEach(function(mv){var s=mv.thumbnail?"background-image:url(\'"+mv.thumbnail+"\')":"";var row=document.createElement("div");row.className="item";row.innerHTML=\'<div class="info"><div class="mini" style="\'+s+\'"></div><div><h4>\'+esc(mv.title)+\'</h4><div class="stats">👁 \'+fmt(mv.views||0)+\'</div></div></div><div class="acts"><button class="primary small" onclick="editMovie(\\\'\'+mv.id+\'\\\')">Edit</button><button class="primary small danger" onclick="delMovie(\\\'\'+mv.id+\'\\\')">Del</button></div>\';el.appendChild(row)})}');
  P.push('async function editMovie(id){var r=await fetch("/api/movie?id="+encodeURIComponent(id));var res=await readJsonSafe(r);var mv=res.data&&res.data.movie;if(!mv)return;$("eid").value=mv.id;$("title").value=mv.title;$("embedUrl").value=mv.embedUrl||"";$("contentUrl").value=mv.contentUrl||"";$("hlsUrl").value=mv.hlsUrl||"";$("thumb").value=mv.thumbnail||"";$("previewUrl").value=mv.previewUrl||"";$("previewUrl").dataset.userEdited="1";$("vurl").value=mv.videoUrl||"";$("ft").textContent="Edit Movie";$("sb").textContent="Update";$("cb").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"})}');
  P.push('async function delMovie(id){if(!confirm("Delete?"))return;var r=await fetch("/api/movies/"+encodeURIComponent(id),{method:"DELETE",headers:{"X-Admin-Password":token}});if(r.ok)loadList()}');
  P.push('async function loadAds(){var r=await fetch("/api/ads");var res=await readJsonSafe(r);var d=res.data||{};$("adTopCode").value=d.top||"";$("adMiddleCode").value=d.middle||"";$("adFooterCode").value=d.footer||"";$("adSponsorCode").value=d.sponsor||""}');
  P.push('async function loadIntervalLink(){try{var r=await fetch("/api/interval-link");var res=await readJsonSafe(r);var d=res.data||{};$("intervalLinkInput").value=d.url||"";$("intervalSecondsInput").value=d.seconds||60;$("intervalFirstDelayInput").value=d.firstDelay||15}catch(e){}}');
  P.push('async function loadAdFrame(){try{var r=await fetch("/api/ad-frame");var res=await readJsonSafe(r);var d=res.data||{};$("adFrameUrl").value=d.url||""}catch(e){}}');
  P.push('async function loadHomeMode(){try{var r=await fetch("/api/home-mode");var res=await readJsonSafe(r);var d=res.data||{};$("homeHiddenToggle").checked=!!d.hidden}catch(e){}}');
  P.push('<\/script></body></html>');
  return P.join("\n");
}
