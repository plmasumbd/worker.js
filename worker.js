// ═══════════════════════════════════════════════════════════
const ADMIN_PASSWORD = "FRONTEND_API_DISABLED";
const API_BASE = "https://cc.rexo.top";
const PAGE_SIZE = 30;
const CACHE_TTL = 5 * 60 * 1000;
const URL_SAFETY_MARGIN = 90 * 1000;
// Thumbnail/preview fallback: if the visitor's network blocks the thumb CDN, load them through cc.rexo.top/api/img (no Cloudflare usage).
const PX_JS = `(function(){var PXB="https://cc.rexo.top/api/img?u=";function pxU(u){return (u&&u.indexOf("//thumb")>=0&&u.indexOf("xnxx-cdn.com")>0&&u.indexOf(PXB)!==0)?PXB+encodeURIComponent(u):u}function fixStyle(st){var out="",i=0,k;while((k=st.indexOf("url(",i))>=0){var e=st.indexOf(")",k);if(e<0)break;var inner=st.slice(k+4,e);var q=inner.charAt(0);var raw=(q==="'"||q==='"')?inner.slice(1,-1):inner;out+=st.slice(i,k)+"url('"+pxU(raw)+"')";i=e+1}return out+st.slice(i)}function pxEl(el){if(!el||el.nodeType!==1)return;var st=el.getAttribute("style");if(st&&st.indexOf("xnxx-cdn.com")>0){var ns=fixStyle(st);if(ns!==st)el.setAttribute("style",ns)}["src","poster"].forEach(function(a){var v=el.getAttribute(a);if(v){var nv=pxU(v);if(nv!==v){el.setAttribute(a,nv);if(a==="src"&&el.tagName==="VIDEO"&&el.muted){try{var pp=el.play();if(pp&&pp.catch)pp.catch(function(){})}catch(e){}}}}})}function pxAll(r){pxEl(r);if(!r.querySelectorAll)return;var l=r.querySelectorAll("[style*='xnxx-cdn'],video,img,source");for(var i=0;i<l.length;i++)pxEl(l[i])}function pxOn(){if(window.__pxOn)return;window.__pxOn=1;pxAll(document.documentElement);new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="attributes")pxEl(m.target);else for(var j=0;j<m.addedNodes.length;j++){if(m.addedNodes[j].nodeType===1)pxAll(m.addedNodes[j])}})}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["style","src","poster"]})}var k="px_mode",v=null;try{v=JSON.parse(localStorage.getItem(k)||"null")}catch(e){}if(v&&Date.now()-v.t<432e5){if(v.on)pxOn();return}var done=0,img=new Image(),t=setTimeout(function(){fin(1)},5000);function fin(on){if(done)return;done=1;clearTimeout(t);try{localStorage.setItem(k,JSON.stringify({on:on,t:Date.now()}))}catch(e){}if(on){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",pxOn);else pxOn()}}img.onload=function(){fin(0)};img.onerror=function(){fin(1)};img.src="https://thumb-cdn77.xnxx-cdn.com/0d5839b4-3ca2-412d-8e2f-3a1d4e26d2a8/0/xn_14_t.jpg?px="+Date.now()})();`;

// SEO: clean scraped titles (remove XNXX.COM, promo codes, site URLs) + serve thumbnails from our own domain.
function cleanTitle(raw){var E={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",comma:",",excl:"!",period:".",colon:":",sol:"/",lpar:"(",rpar:")",ndash:"\u2013",mdash:"\u2014",quest:"?",num:"#",semi:";",hyphen:"-",lsqb:"[",rsqb:"]",nbsp:" ",rsquo:"\u2019",lsquo:"\u2018",ldquo:"\u201c",rdquo:"\u201d",hellip:"\u2026",plus:"+",equals:"=",ast:"*",percnt:"%",dollar:"$",commat:"@",lowbar:"_",verbar:"|"};var s=String(raw||"");for(var i=0;i<2;i++)s=s.replace(/&#x([0-9a-f]+);/gi,function(_,h){return String.fromCodePoint(Math.min(1114111,parseInt(h,16)))}).replace(/&#(\d+);/g,function(_,n){return String.fromCodePoint(Math.min(1114111,+n))}).replace(/&([a-z]+);/gi,function(m,n){var v=E[n.toLowerCase()];return v==null?m:v});s=s.replace(/[\r\n\t]+/g," ").replace(/\s*[-\u2013|:]*\s*\b(apply|use)\s+code\b.*$/i,"").replace(/\bfull scene on\s+\S+\s*[-\u2013]?\s*/ig,"").replace(/(https?:\/\/)?(www[\s.])?brazzers\.xxx\/gift\s*-\s*copy and watch full\s*/ig,"").replace(/(https?:\/\/)?www[\s.]\S+\.com\b/ig,"").replace(/(https?:\/\/)?\b[a-z0-9-]+\.(com|xxx|net|co)\b\s*[-\u2013]?\s*/ig,"").replace(/\b(xnxx|xvideos)\b/ig,"").replace(/\bembed video\b/ig,"").replace(/\s*\b\d+\.mp4\b/ig,"").replace(/\s{2,}/g," ").replace(/^[\s\-\u2013|:]+|[\s\-\u2013|:]+$/g,"").trim();s=s.replace(/&[a-z]*$/i,"").replace(/[\s\-\u2013|:]+$/,"").trim();return s.length>=2?s:"Free HD Adult Video"}
function cleanMovie(m){if(m&&m.title)m.title=cleanTitle(m.title);return m}
function cleanData(d){if(d&&Array.isArray(d.items))d.items.forEach(cleanMovie);if(d&&d.movie)cleanMovie(d.movie);return d}
function selfThumb(u){var m=/^https:\/\/(thumb[a-z0-9-]*)\.xnxx-cdn\.com\/(.+)$/i.exec(String(u||""));return m?"https://adultmovie.top/thumb/"+m[1]+"/"+m[2]:String(u||"")}
async function thumbProxy(request,p){var m=/^\/thumb\/(thumb[a-z0-9-]*)\/(.+)$/i.exec(p);if(!m||!/\.(jpe?g|png|webp)$/i.test(m[2]))return new Response("Not found",{status:404});var cache=caches.default;var key=new Request("https://adultmovie.top"+p);var hit=await cache.match(key);if(hit)return hit;var r=await fetch("https://"+m[1]+".xnxx-cdn.com/"+m[2],{cf:{cacheTtl:2592000,cacheEverything:true}});if(!r.ok)return new Response("Not found",{status:404});var out=new Response(r.body,{headers:{"Content-Type":r.headers.get("Content-Type")||"image/jpeg","Cache-Control":"public, max-age=2592000, immutable","Access-Control-Allow-Origin":"*"}});await cache.put(key,out.clone());return out}
const CT_JS = "(function(){function cleanTitle(raw){var E={amp:\"&\",lt:\"<\",gt:\">\",quot:'\"',apos:\"'\",comma:\",\",excl:\"!\",period:\".\",colon:\":\",sol:\"/\",lpar:\"(\",rpar:\")\",ndash:\"\\u2013\",mdash:\"\\u2014\",quest:\"?\",num:\"#\",semi:\";\",hyphen:\"-\",lsqb:\"[\",rsqb:\"]\",nbsp:\" \",rsquo:\"\\u2019\",lsquo:\"\\u2018\",ldquo:\"\\u201c\",rdquo:\"\\u201d\",hellip:\"\\u2026\",plus:\"+\",equals:\"=\",ast:\"*\",percnt:\"%\",dollar:\"$\",commat:\"@\",lowbar:\"_\",verbar:\"|\"};var s=String(raw||\"\");for(var i=0;i<2;i++)s=s.replace(/&#x([0-9a-f]+);/gi,function(_,h){return String.fromCodePoint(Math.min(1114111,parseInt(h,16)))}).replace(/&#(\\d+);/g,function(_,n){return String.fromCodePoint(Math.min(1114111,+n))}).replace(/&([a-z]+);/gi,function(m,n){var v=E[n.toLowerCase()];return v==null?m:v});s=s.replace(/[\\r\\n\\t]+/g,\" \").replace(/\\s*[-\\u2013|:]*\\s*\\b(apply|use)\\s+code\\b.*$/i,\"\").replace(/\\bfull scene on\\s+\\S+\\s*[-\\u2013]?\\s*/ig,\"\").replace(/(https?:\\/\\/)?(www[\\s.])?brazzers\\.xxx\\/gift\\s*-\\s*copy and watch full\\s*/ig,\"\").replace(/(https?:\\/\\/)?www[\\s.]\\S+\\.com\\b/ig,\"\").replace(/(https?:\\/\\/)?\\b[a-z0-9-]+\\.(com|xxx|net|co)\\b\\s*[-\\u2013]?\\s*/ig,\"\").replace(/\\b(xnxx|xvideos)\\b/ig,\"\").replace(/\\bembed video\\b/ig,\"\").replace(/\\s*\\b\\d+\\.mp4\\b/ig,\"\").replace(/\\s{2,}/g,\" \").replace(/^[\\s\\-\\u2013|:]+|[\\s\\-\\u2013|:]+$/g,\"\").trim();s=s.replace(/&[a-z]*$/i,\"\").replace(/[\\s\\-\\u2013|:]+$/,\"\").trim();return s.length>=2?s:\"Free HD Adult Video\"}function cl(d){if(!d||typeof d!==\"object\")return d;if(Array.isArray(d.items))d.items.forEach(function(m){if(m&&m.title)m.title=cleanTitle(m.title)});if(d.movie&&d.movie.title)d.movie.title=cleanTitle(d.movie.title);if(Array.isArray(d.titles))d.titles=d.titles.map(cleanTitle);return d}var of=window.fetch.bind(window);window.fetch=function(u,o){var s=typeof u===\"string\"?u:(u&&u.url)||\"\";var get=!o||!o.method||String(o.method).toUpperCase()===\"GET\";if(!get||!/\\/api\\/(movie|movies|titles)(\\?|\\/|$)/.test(s)||/track-view/.test(s))return of(u,o);return of(u,o).then(function(r){if(!r.ok)return r;return r.clone().json().then(function(d){return new Response(JSON.stringify(cl(d)),{status:r.status,headers:{\"Content-Type\":\"application/json\"}})}).catch(function(){return r})})}})();";

// SEO: unique, readable text for watch and tag pages (no extra requests; built from data already loaded).
function seoHash(s){var h=2166136261;s=String(s||"");for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function seoPick(arr,h,k){return arr[(h>>>(k*3))%arr.length]}
function seoMatchTabs(title,tabs){var t=" "+String(title||"").toLowerCase().replace(/[^a-z0-9]+/g," ")+" ";return tabs.filter(function(x){var q=String(x.search||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();return q&&t.indexOf(" "+q+" ")>=0})}
function seoWatchText(movie,title,tabs,related){var h=seoHash(movie.id);var m=seoMatchTabs(title,tabs);var cats=m.slice(0,3).map(function(x){return x.label});var views=Number(movie.views)||0;var d=new Date(Number.isFinite(Number(movie.createdAt))?Number(movie.createdAt):movie.createdAt);var added=movie.createdAt&&!isNaN(d)?d.toLocaleDateString("en-US",{month:"long",year:"numeric"}):"";var rel=related.slice(0,3).map(function(r){return String(r.title||"").trim()}).filter(Boolean);var catTxt=cats.length?cats.join(", "):"adult";
var a=[ "\""+title+"\" is a free "+catTxt+" video you can stream in HD on AdultMovie, with no signup and no download needed.", "Watch \""+title+"\" online for free on AdultMovie. This "+catTxt+" clip plays in HD right in your browser, on phone or desktop.", "AdultMovie brings you \""+title+"\", a "+catTxt+" video that streams free in HD with fast loading and no account required." ];
var b=[ views>0?"It has been watched "+views.toLocaleString("en-US")+" times so far"+(added?" since it was added in "+added:"")+".":(added?"It was added in "+added+".":"It is one of the newer additions to the site."), views>0?"So far it has "+views.toLocaleString("en-US")+" views"+(added?" and has been on the site since "+added:"")+".":(added?"It joined the collection in "+added+".":"It was added to the collection recently.") ];
var c=[ "The player picks the best quality for your connection, and you can switch between HD and Ultra HD at any time.", "Playback starts quickly, and the quality menu lets you choose HD or Ultra HD depending on your connection.", "You can change the video quality from the player menu, and the stream adjusts to slow mobile networks." ];
var e=[ cats.length?"If you like this one, browse more "+cats.join(", ")+" videos in the categories below.":"Browse the categories below for more videos like this.", cats.length?"Find more "+cats[0]+" videos and similar clips in the category links below.":"More similar clips are listed in the categories below." ];
var r=rel.length?seoPick(["Viewers who watched this also opened "+rel.join(", ")+".","Similar videos on AdultMovie include "+rel.join(", ")+"."],h,4):"";
return {text:[seoPick(a,h,0),seoPick(b,h,1),seoPick(c,h,2),r,seoPick(e,h,3)].filter(Boolean).join(" "),tabs:(m.length?m:[]).slice(0,6)}}
function seoTagText(label,total,items,tabs){var h=seoHash(label);var top=items.slice(0,4).map(function(m){return String(m.title||"").trim()}).filter(Boolean);var others=tabs.filter(function(t){return t.label!==label});var o=[];for(var i=0;i<others.length&&o.length<4;i++){o.push(others[(h+i*7)%others.length].label)}o=o.filter(function(x,i,a){return a.indexOf(x)===i});var n=Number(total)||items.length;
var a=["This page collects "+n+" free "+label+" videos on AdultMovie, all streaming in HD with no signup.","AdultMovie has "+n+" free "+label+" videos in this category, ready to stream in HD without an account.","Browse "+n+" free "+label+" videos, hand-sorted into one category on AdultMovie and streaming in HD."];
var b=["New "+label+" videos are added regularly, and the most watched ones rise to the top.","The list is updated often, so check back for fresh "+label+" clips.","Fresh "+label+" uploads land here regularly, alongside the most popular older clips."];
var c=top.length?seoPick(["Popular picks right now include "+top.join(", ")+".","Some of the most viewed "+label+" videos here are "+top.join(", ")+"."],h,2):"";
var d=["Every video opens in a fast player with HD and Ultra HD quality options that work on phones, tablets and desktops.","Each clip plays in the browser with a choice of HD or Ultra HD, and loads quickly even on mobile data."];
var e=o.length?seoPick(["If you want something different, try the "+o.join(", ")+" categories.","Related categories you may like: "+o.join(", ")+"."],h,4):"";
return [seoPick(a,h,0),seoPick(b,h,1),c,seoPick(d,h,3),e].filter(Boolean).join(" ")}
// ═══════════════════════════════════════════════════════════
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    if (url.protocol === "http:" && !p.startsWith("/api/")) { url.protocol = "https:"; return Response.redirect(url.toString(), 301); }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Admin-Password", "Access-Control-Max-Age": "86400" } });
    }

    // Backup API proxy: browsers call cc.rexo.top directly first; only if that fails do they use
    // adultmovie.top/api/* (so Cloudflare request usage stays low). Video stream never goes through here.
    if (p.startsWith("/api/")) return proxyApi(request, url);

    if (p === "/robots.txt") return new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://adultmovie.top/sitemap.xml\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    if (p === "/sitemap.xml") return sitemapIndex();
    if (p === "/sitemap-pages.xml") return sitemapPages();
    { const sm = p.match(/^\/sitemap-(\d{1,3})\.xml$/); if (sm) return sitemap(env, Number(sm[1])); }
    if (p.startsWith("/thumb/")) return thumbProxy(request, p);
    if (p === "/yandex_106836d7b53e76eb.html") return html('<html> <head> <meta http-equiv="Content-Type" content="text/html; charset=UTF-8"> </head> <body>Verification: 106836d7b53e76eb</body> </html>');
    if (p === "/site/partners") return partnersApi(request, env);
    if (p === "/dmca" || p === "/dmca/") return legalPage("dmca");
    if (p === "/2257" || p === "/2257/") return legalPage("2257");
    if (p === "/privacy" || p === "/privacy/") return legalPage("privacy");
    if (p === "/terms" || p === "/terms/") return legalPage("terms");
    if (p === "/partners" || p === "/partners/") return withPartners(html(partnersPage()), env);
    if (p === "/") {
      // Search result pages (/?search=...) are thin/duplicate: keep them out of Google, links still followed
      if ((url.searchParams.get("search") || "").trim()) {
        const r0 = await withPartners(html(homePage().replace('<meta name="robots" content="index,follow,max-image-preview:large">', '<meta name="robots" content="noindex,follow">')), env);
        const h0 = new Headers(r0.headers); h0.set("X-Robots-Tag", "noindex, follow");
        return new Response(r0.body, { status: r0.status, headers: h0 });
      }
      return withPartners(html(homePage()), env);
    }
    if (p === "/admin") return html(adminPage());
    if (p === "/watch") return withPartners(await watchPage(url.searchParams.get("id"), env), env);
    if (p === "/embed") return await embedPage(url.searchParams.get("id"));
    if (p.startsWith("/tag/")) return withPartners(await tagPage(decodeURIComponent(p.slice(5)).replace(/\/+$/, ""), Number(url.searchParams.get("page") || 1)), env);

    return goHomePage(404);
  }
};

async function proxyApi(request, url) {
  const target = API_BASE + url.pathname + url.search;
  const h = new Headers();
  ["content-type", "x-admin-password", "range", "accept"].forEach(k => { const v = request.headers.get(k); if (v) h.set(k, v); });
  const ip = request.headers.get("cf-connecting-ip"); if (ip) h.set("X-Forwarded-For", ip);
  h.set("User-Agent", "adultmovie-proxy/1.0");
  const init = { method: request.method, headers: h, redirect: "follow" };
  if (request.method !== "GET" && request.method !== "HEAD") init.body = await request.arrayBuffer();
  let lastErr = "";
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(target, init);
      const out = new Headers(r.headers);
      out.set("Access-Control-Allow-Origin", "*");
      out.delete("set-cookie");
      if (!out.get("Cache-Control")) out.set("Cache-Control", "no-store");
      return new Response(r.body, { status: r.status, headers: out });
    } catch (e) { lastErr = String(e && e.message || e); }
  }
  return new Response(JSON.stringify({ error: "Backend unreachable", detail: lastErr }), { status: 502, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
}

// Wrong link / missing video -> show a short note and go to the main home page after 1 second
function goHomePage(status) {
  const page = '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="1;url=/"><title>Page not found | AdultMovie</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f0f0f;color:#eee;font-family:system-ui,sans-serif;text-align:center}a{color:#ff315f}</style></head><body><div><h2 style="color:#ff315f;margin:0 0 10px">Page not found</h2><p>Going to home page... <a href="/">Go now</a></p></div><script>setTimeout(function(){location.replace("/")},1000)</script></body></html>';
  return new Response(page, { status: status || 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, follow" } });
}

function html(s) { return new Response(s, { headers: { "Content-Type": "text/html; charset=utf-8" } }); }

// ═══════════════════════════════════════════════════════════
// 🏠 Home Page — with 5s Hover Preview
// ═══════════════════════════════════════════════════════════
function homePage() {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AdultMovie - Free HD Adult Videos &amp; Porn Tube, Updated Daily</title>
<meta name="description" content="Watch free HD adult videos on AdultMovie. Thousands of porn clips in Anal, Big Ass, Boobs, Pussy and Tits categories, no signup, new uploads daily. 18+ only.">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="https://adultmovie.top/"><meta name="yandex-verification" content="106836d7b53e76eb" /><meta name="rating" content="RTA-5042-1996-1400-1577-RTA">
<meta property="og:type" content="website"><meta property="og:site_name" content="AdultMovie">
<meta property="og:title" content="AdultMovie - Free HD Adult Videos &amp; Porn Tube, Updated Daily"><meta property="og:description" content="Watch free HD adult videos on AdultMovie. Thousands of porn clips in Anal, Big Ass, Boobs, Pussy and Tits categories, no signup, new uploads daily. 18+ only."><meta property="og:url" content="https://adultmovie.top/">
<meta name="twitter:card" content="summary">
<style>
*{margin:0;padding:0;box-sizing:border-box}body{font-family:system-ui,sans-serif;background:#0f0f0f;color:#eee;min-height:100vh}
header{background:#1a1a1a;padding:62px 24px 12px;display:flex;justify-content:center;align-items:center;border-bottom:2px solid #ff0040;position:sticky;top:0;z-index:100;flex-wrap:wrap;gap:10px;transition:transform .25s ease}header.nav-hidden{transform:translateY(-110%)}
header a.logo{color:#ff315f;font-size:23px;font-weight:800;text-decoration:none;position:absolute;top:12px;left:14px;transform:none;white-space:nowrap;letter-spacing:.2px;max-width:calc(100% - 92px);overflow:hidden;text-overflow:ellipsis}
.search-toggle{position:absolute;right:14px;top:8px;width:48px;height:44px;border:1px solid #444;background:#292929;color:#fff;border-radius:11px;font-size:25px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2}
.search-toggle:active{transform:scale(.96)}
.search-box{flex:0 1 560px;width:100%;max-width:560px;min-width:220px;height:44px;display:flex;align-items:center;gap:8px;padding:4px 5px 4px 13px;background:#111;border:1px solid #393939;border-radius:12px;box-shadow:0 3px 14px rgba(0,0,0,.22);transition:border-color .2s,box-shadow .2s}.search-box:focus-within{border-color:#ff315f;box-shadow:0 0 0 3px rgba(255,0,64,.14)}.search-icon{font-size:25px;line-height:1;color:#aaa}.search-box input{width:100%;min-width:0;height:34px;background:transparent;border:0;color:#fff;outline:none;font-size:14px}.search-box input::placeholder{color:#888}.search-box input::-webkit-search-cancel-button{cursor:pointer}.search-box button{height:36px;background:linear-gradient(135deg,#ff315f,#e6003b);color:#fff;border:0;padding:0 18px;border-radius:9px;cursor:pointer;font-weight:700;white-space:nowrap}.search-box button:hover{filter:brightness(1.1)}.search-box{transition:opacity .22s ease,transform .22s ease}.search-box.search-hidden{opacity:0;transform:translateY(-12px);pointer-events:none;max-height:0;height:0;padding-top:0;padding-bottom:0;border-width:0;margin:0;overflow:hidden;visibility:hidden}.ad:empty{display:none}@media(max-width:600px){header{padding:60px 14px 12px}.search-box{order:2;flex-basis:100%;max-width:none}.search-box button{padding:0 15px}.box{padding:14px 12px 30px}}
.box{max-width:1300px;margin:0 auto;padding:30px 20px}.grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.card{background:#1c1c1c;border-radius:10px;overflow:hidden;cursor:pointer;transition:.3s;position:relative;color:#eee}
.card:hover{transform:translateY(-5px);box-shadow:0 10px 25px rgba(255,0,64,.3)}
.thumb{width:100%;aspect-ratio:16/9;background:#333 center/cover no-repeat;position:relative;overflow:hidden}
.thumb video.preview-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s ease;z-index:2;background:#000;pointer-events:none}
.thumb video.preview-video.active{opacity:1}
.play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:50px;height:50px;background:rgba(255,0,64,.9);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;z-index:3;transition:opacity .25s}
.card:hover .thumb .play{opacity:0}
.views-badge{position:absolute;bottom:6px;left:6px;background:rgba(0,0,0,.75);color:#fff;font-size:11px;padding:3px 8px;border-radius:4px;z-index:4}.dur-badge{position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,.8);color:#fff;font-size:11px;font-weight:700;padding:3px 6px;border-radius:4px;z-index:4;pointer-events:none}
.watched-badge{position:absolute;top:6px;right:6px;background:#00c853;color:#000;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:10px;z-index:4}
.info{padding:12px}.info h3{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pager{display:flex;justify-content:center;gap:8px;margin-top:40px;flex-wrap:wrap}.pager button{padding:10px 16px;background:#1c1c1c;color:#eee;border:1px solid #333;border-radius:6px;cursor:pointer}
.pager button.active{background:#ff0040;border-color:#ff0040}.pager button:disabled{opacity:.3}.pager .pg-dots{padding:10px 4px;color:#888;font-weight:700;letter-spacing:2px}@media(max-width:600px){.pager{gap:6px}.pager button{padding:8px 11px;font-size:13px}}
.empty{text-align:center;padding:60px;color:#666;grid-column:1/-1}.ad{margin:20px 0;text-align:center;overflow:hidden}
</style></head><body><script>${PX_JS}</script><script>${CT_JS}</script>
<header><a href="https://adultmovie.top/" class="logo" aria-label="AdultMovie.top Home">AdultMovie.top</a><button type="button" class="search-toggle" id="homeSearchToggle" aria-label="Open search" aria-expanded="false" onclick="toggleHomeSearch()">⌕</button><form class="search-box search-hidden" onsubmit="event.preventDefault();triggerSearch()"><span class="search-icon" aria-hidden="true">⌕</span><input id="searchInput" type="search" autocomplete="off" placeholder="Search videos by title..." aria-label="Search videos"><button type="submit">Search</button></form></header>
<div class="box"><div id="adTop" style="height:0;margin:0;overflow:hidden"></div><div id="homeTabs" class="htabs"></div><div class="ad" id="adSponsor"></div><div id="pagerTop" class="pager" style="margin:0 0 22px"></div><div id="grid" class="grid"></div><div class="ad" id="adMiddle"></div><div id="pager" class="pager"></div><div class="ad" id="adBot"></div><div class="ad" id="adFooter"></div></div>
<script>
var API_BASE="https://cc.rexo.top";var DIRECT_API=API_BASE;(function(){var of=window.fetch.bind(window);window.fetch=function(u,o){if(typeof u==="string"&&u.indexOf(DIRECT_API+"/api/")===0&&u.indexOf("/api/stream")<0){return of(u,o).catch(function(){return of(u.slice(DIRECT_API.length),o)})}return of(u,o)}})();var SEED=Math.random().toString(36).substring(2,12),P=1,S=(new URLSearchParams(location.search).get("search")||"").trim(),AD_FRAME_URL="",MIDDLE_AD_CODE="",MIDDLE_AD_SEQ=0;
// Empty ?search= in the URL -> straight to the main home page
if(new URLSearchParams(location.search).has("search")&&!S){location.replace("/")}
var HOME_REDIRECT_TIMER=null;
function goHomeSoon(msg){
  var g=$("grid");if(!g)return;
  var secs=1;
  g.innerHTML='<div class="empty" style="grid-column:1/-1;text-align:center;padding:40px 16px">'+esc(msg)+'<br><span style="color:#888;font-size:14px">Going to home page in <b id="goHomeSecs">'+secs+'</b>s... <a href="/" style="color:#ff315f">Go now</a></span></div>';
  $("pager").innerHTML="";if($("pagerTop"))$("pagerTop").innerHTML="";
  if(HOME_REDIRECT_TIMER)clearInterval(HOME_REDIRECT_TIMER);
  HOME_REDIRECT_TIMER=setInterval(function(){secs--;var el=$("goHomeSecs");if(el)el.textContent=secs;if(secs<=0){clearInterval(HOME_REDIRECT_TIMER);location.href="/"}},1000);
}
function $(i){return document.getElementById(i)}
function getWatched(){try{return JSON.parse(localStorage.getItem("watched_ids")||"[]")}catch(e){return[]}}function fmtDur(s){s=Math.round(Number(s)||0);if(s<=0)return"";var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+":"+(m<10?"0":""):"")+m+":"+(x<10?"0":"")+x}
function fmt(n){n=parseInt(n)||0;if(n>=1e6)return(n/1e6).toFixed(1)+"M";if(n>=1e3)return(n/1e3).toFixed(1)+"K";return n}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function toggleHomeSearch(){var f=$("searchInput").closest("form"),b=$("homeSearchToggle"),closed=f.classList.toggle("search-hidden");b.setAttribute("aria-expanded",String(!closed));b.setAttribute("aria-label",closed?"Open search":"Close search");if(!closed)setTimeout(function(){$("searchInput").focus()},220)}
function triggerSearch(){S=$("searchInput").value.trim();P=1;var u=new URL("https://adultmovie.top/");if(S)u.searchParams.set("search",S);location.href=u.pathname+u.search;}
(function(){var lastY=window.scrollY||0,ticking=false;window.addEventListener("scroll",function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){var y=window.scrollY||0,nav=document.querySelector("header");if(nav){if(y<40||y<lastY-3)nav.classList.remove("nav-hidden");else if(y>lastY+3)nav.classList.add("nav-hidden")}lastY=y;ticking=false})},{passive:true})})();
function injectAds(id,code){var c=$(id);if(!c)return;c.innerHTML="";var t=document.createElement("div");t.innerHTML=code;var sc=[];Array.from(t.childNodes).forEach(function(n){if(n.tagName==="SCRIPT"){var s=document.createElement("script");if(n.src)s.src=n.src;else s.textContent=n.textContent;sc.push(s)}else{c.appendChild(n.cloneNode(true))}});sc.forEach(function(s){c.appendChild(s)})}
async function loadAds(){if(localStorage.getItem("admin_token"))return;try{var r=await fetch(API_BASE + "/api/ads");var d=await r.json();if(d.top)injectAds("adTop",d.top);if(d.middle){MIDDLE_AD_CODE=d.middle;placeRandomMiddleBanner()}if(d.footer)injectAds("adFooter",d.footer);if(d.sponsor)injectAds("adSponsor",d.sponsor);else if(d.code){injectAds("adTop",d.code);injectAds("adFooter",d.code)}}catch(e){}}
function placeRandomMiddleBanner(){var g=$("grid");if(!g||!MIDDLE_AD_CODE||localStorage.getItem("admin_token"))return;var old=document.getElementById("randomMiddleBanner");if(old)old.remove();var banner=document.createElement("div");banner.className="ad";banner.id="randomMiddleBanner"+(++MIDDLE_AD_SEQ);banner.style.gridColumn="1 / -1";var cards=Array.from(g.children).filter(function(n){return n.classList&&n.classList.contains("card")});if(!cards.length)return;var slot=Math.floor(Math.random()*(cards.length+1));g.insertBefore(banner,cards[slot]||null);var t=document.createElement("div");t.innerHTML=MIDDLE_AD_CODE;var scripts=[];Array.from(t.childNodes).forEach(function(n){if(n.tagName==="SCRIPT"){var sc=document.createElement("script");if(n.src)sc.src=n.src;else sc.textContent=n.textContent;scripts.push(sc)}else{banner.appendChild(n.cloneNode(true))}});scripts.forEach(function(sc){banner.appendChild(sc)})}
async function loadAdFrameUrl(){try{var r=await fetch(API_BASE + "/api/ad-frame");var d=await r.json();AD_FRAME_URL=(d.url||"").trim()}catch(e){}}

function hiddenIframe(url){
  return new Promise(function(resolve){
    var ifr=document.createElement("iframe");
    ifr.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-9999";
    ifr.src=url;var done=false;
    var timer=setTimeout(function(){if(done)return;done=true;try{document.body.removeChild(ifr)}catch(e){};resolve(null)},2000);
    ifr.onload=function(){
      if(done)return;
      setTimeout(function(){
        try{
          var doc=ifr.contentDocument||ifr.contentWindow.document;
          if(!doc)throw new Error("no doc");
          var html=doc.documentElement.outerHTML;
          if(!html||html.length<100)throw new Error("empty");
          done=true;clearTimeout(timer);try{document.body.removeChild(ifr)}catch(e){};resolve(html)
        }catch(e){done=true;clearTimeout(timer);try{document.body.removeChild(ifr)}catch(e2){};resolve(null)}
      },800)
    };
    document.body.appendChild(ifr)
  })
}
function extractVideoUrlsClient(html){
  function grab(name){
    var p=html.indexOf(name);if(p<0)return "";
    var a=html.indexOf("(",p);if(a<0)return "";
    var q=html.indexOf("'",a);var d='"';
    if(q<0){q=html.indexOf('"',a);d='"'}else d="'";
    if(q<0)return "";
    var e=html.indexOf(d,q+1);if(e<0)return "";
    return html.slice(q+1,e).replace(/&amp;/g,"&");
  }
  var hd=grab("setVideoUrlHigh"),hls=grab("setVideoHLS");
  return {hd:hd.indexOf(".m3u8")>=0?"":hd,hls:hls};
}
async function fetchHtmlBrowserClient(url){
  var ifrPromise=hiddenIframe(url);
  var proxies=[
    {pre:"https://api.allorigins.win/raw?url=",hdr:{}},
    {pre:"https://corsproxy.io/?url=",hdr:{}},
    {pre:"https://r.jina.ai/",hdr:{"Accept":"text/plain","X-Return-Format":"html"}}
  ];
  var proxyPromises=proxies.map(function(p){
    return fetch(p.pre+encodeURIComponent(url),{headers:p.hdr})
      .then(function(r){return r.ok?r.text():null})
      .then(function(t){return (t&&t.length>200&&(t.indexOf("setVideoUrl")>-1||t.indexOf("setVideoHLS")>-1||t.indexOf(".mp4")>-1||t.indexOf(".m3u8")>-1))?t:null})
      .catch(function(){return null});
  });
  var allPromises=[ifrPromise].concat(proxyPromises);
  return new Promise(function(resolve){
    var done=false;
    allPromises.forEach(function(p){
      p.then(function(h){
        if(done)return;
        if(h&&h.length>200&&(h.indexOf("setVideoUrl")>-1||h.indexOf("setVideoHLS")>-1||h.indexOf(".mp4")>-1||h.indexOf(".m3u8")>-1)){
          done=true;resolve(h);
        }
      }).catch(function(){});
    });
    setTimeout(function(){if(!done){done=true;resolve(null)}},4000);
  });
}
async function scrapeLinksFromSources(movie){
  // 1st try Embed URL, then fall back to the optional Watch Page URL
  var srcs=[movie.embedUrl,movie.watchUrl].filter(function(x){return !!x});
  for(var i=0;i<srcs.length;i++){
    try{
      var html=await fetchHtmlBrowserClient(srcs[i]);
      if(!html)continue;
      var l=extractVideoUrlsClient(html);
      if(l.hd||l.hls)return l;
    }catch(e){}
  }
  return null;
}
async function silentScrape(movie){
  if(!movie||(!movie.embedUrl&&!movie.watchUrl))return false;
  if(movie._scraping)return false;
  var needs=!movie.contentUrl||!movie.hlsUrl||(movie.urlExpiry&&Date.now()>movie.urlExpiry-60000);
  if(!needs)return false;
  movie._scraping=true;
  try{
    var links=await scrapeLinksFromSources(movie);
    if(!links){movie._scraping=false;return false}
    var r=await fetch(API_BASE + "/api/silent-refresh",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:movie.id,videoUrl:links.hd,hlsUrl:links.hls})});
    var d=await r.json();
    if(d&&d.ok){if(links.hd){movie.contentUrl=links.hd;movie.videoUrl=links.hd}if(links.hls)movie.hlsUrl=links.hls;movie.urlExpiry=Date.now()+(5*60*1000)}
    movie._scraping=false;
    return d&&d.ok===true;
  }catch(e){movie._scraping=false;return false}
}
function bgScrape(movies){
  var c=movies.filter(function(m){if(!m.embedUrl&&!m.watchUrl)return false;if(!m.contentUrl)return true;if(m.urlExpiry&&Date.now()>m.urlExpiry-120000)return true;return false}).slice(0,3);
  c.forEach(function(mv,i){setTimeout(function(){silentScrape(mv)},3000+i*2000)})
}

async function load(p){
  P=p;
  try{var hm=await fetch(API_BASE + "/api/home-mode");var hmd=await hm.json();if(hmd.hidden){var gg=$("grid");gg.innerHTML="";gg.style.display="block";gg.innerHTML='<div style="min-height:55vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px"><div style="font-size:clamp(48px,12vw,110px);font-weight:900;letter-spacing:4px;color:#ff315f;text-shadow:0 0 25px rgba(255,49,95,.3);">COMING SOON</div></div>';$("pager").innerHTML="";var rm=document.getElementById("randomMiddleBanner");if(rm)rm.remove();if(MIDDLE_AD_CODE)injectAds("adMiddle",MIDDLE_AD_CODE);return;}$("grid").style.display="";}catch(e){}
  var u=API_BASE+"/api/movies?page="+p+"&seed="+encodeURIComponent(SEED);
  var w=getWatched().slice(-60).join(",");
  if(w)u+="&watched="+encodeURIComponent(w);
  if(S)u+="&search="+encodeURIComponent(S);
  try{
    var r,d=null,_pw=0;
    try{r=await fetch(API_BASE+"/api/movies/list",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({page:p,seed:SEED,search:S||"",watched:getWatched()})});if(!r.ok)throw 0;d=await r.json();if(!d||!d.items)throw 0;_pw=1}catch(e0){d=null}
    if(!d){try{r=await fetch(u);if(!r.ok)throw 0;d=await r.json()}
    catch(e1){r=await fetch(u.slice(DIRECT_API.length));d=await r.json()}}
    var g=$("grid");
    g.innerHTML="";
    if(!d.items||!d.items.length){if(S){goHomeSoon('No videos found for "'+S+'"');return}g.innerHTML='<div class="empty">No videos</div>';$("pager").innerHTML="";return}
    var ws={};getWatched().forEach(function(x){ws[String(x)]=1});var _nw=d.items.filter(function(m){return !ws[String(m.id)]});if(!_pw&&_nw.length)d.items=_nw;
    d.items.forEach(function(m){
      var a=document.createElement("div");
      a.className="card";
      var s=m.thumbnail?"background-image:url('"+m.thumbnail+"')":"";
      var badge=ws[String(m.id)]?'<div class="watched-badge">✓ Watched</div>':"";
      var v=m.views||(Math.floor(Math.random()*4500)+500);
      a.innerHTML='<div class="thumb" style="'+s+'">'+badge+'<div class="views-badge">👁 '+fmt(v)+'</div>'+(fmtDur(m.duration)?'<div class="dur-badge">'+fmtDur(m.duration)+'</div>':'')+'<div class="play">▶</div></div><div class="info"><h3>'+esc(m.title)+'</h3></div>';
      a.onclick=function(){location.href="/watch?id="+m.id};

      // ✅ 5s HOVER PREVIEW (retry + proxy fallback, mobile tap reset)
      var previewVideo=null,previewTimer=null,stopTimer=null,loadTimer=null,hovered=false,touchMode=false,pvTry=0;
      function pvSrc(n){var u=m.previewUrl,PXB="https://cc.rexo.top/api/img?u=";if(n>=2&&u.indexOf(PXB)!==0&&u.indexOf("-cdn.com")>0)return PXB+encodeURIComponent(u);return u}
      function killPv(){
        if(loadTimer){clearTimeout(loadTimer);loadTimer=null}
        if(previewVideo){try{previewVideo.pause()}catch(e){};previewVideo.remove();previewVideo=null}
      }
      function startPreview(){
        if(previewVideo||!m.previewUrl||!hovered)return;
        var thumb=a.querySelector(".thumb");
        if(!thumb)return;
        var v=document.createElement("video");
        previewVideo=v;
        v.className="preview-video";
        v.muted=true;
        v.loop=true;
        v.playsInline=true;
        v.setAttribute("playsinline","");
        v.preload="auto";
        var ok=false;
        function fail(){if(ok||previewVideo!==v)return;killPv();if(hovered&&pvTry<2){pvTry++;previewTimer=setTimeout(startPreview,700)}}
        v.addEventListener("loadeddata",function(){
          if(previewVideo!==v)return;ok=true;
          if(loadTimer){clearTimeout(loadTimer);loadTimer=null}
          v.classList.add("active");
          if(touchMode){if(stopTimer)clearTimeout(stopTimer);stopTimer=setTimeout(stopPreview,5000)}
        });
        v.addEventListener("error",fail);
        v.src=pvSrc(pvTry);
        thumb.appendChild(v);
        loadTimer=setTimeout(fail,8000);
        var pp=v.play();if(pp&&pp.catch)pp.catch(function(){});
      }
      function stopPreview(){
        hovered=false;touchMode=false;pvTry=0;
        if(previewTimer){clearTimeout(previewTimer);previewTimer=null}
        if(stopTimer){clearTimeout(stopTimer);stopTimer=null}
        killPv();
      }
      a.onmouseenter=function(){
        if(hovered)return;hovered=true;touchMode=false;pvTry=0;
        if(!m.contentUrl||(m.urlExpiry&&Date.now()>m.urlExpiry-120000)){silentScrape(m)}
        if(m.previewUrl){previewTimer=setTimeout(startPreview,400)}
      };
      a.onmouseleave=function(){stopPreview()};
      a.ontouchstart=function(){
        if(hovered&&previewVideo)return;
        stopPreview();hovered=true;touchMode=true;
        if(!m.contentUrl||(m.urlExpiry&&Date.now()>m.urlExpiry-120000)){silentScrape(m)}
        if(m.previewUrl){startPreview();stopTimer=setTimeout(stopPreview,15000)}
      };

      g.appendChild(a);
    });
    if(AD_FRAME_URL&&!S&&!localStorage.getItem("admin_token")){
      var adCard=document.createElement("div");
      adCard.className="card";
      adCard.style.cursor="default";
      adCard.innerHTML='<div class="thumb" style="background:#000;position:relative;overflow:hidden;"><iframe src="'+AD_FRAME_URL.replace(/"/g,"&quot;")+'" class="sponsor-desk" style="position:absolute;top:0;left:0;width:1280px;height:720px;border:0;transform-origin:0 0;transform:scale(0.2);" loading="lazy" scrolling="no" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads"></iframe></div><div class="info"><h3 style="color:#ff9800">📢 Sponsored</h3></div>';
      // Desktop-size site (1280x720) shrunk to fit the video-card box, so nothing gets cut off
      (function(card){var th=card.querySelector(".thumb"),fr=card.querySelector("iframe.sponsor-desk");if(!th||!fr)return;function fit(){var w=th.clientWidth||200;fr.style.transform="scale("+(w/1280)+")"}fit();setTimeout(fit,50);if(window.ResizeObserver){new ResizeObserver(fit).observe(th)}else{window.addEventListener("resize",fit)}})(adCard);
      // Sponsored card stays in its original fixed position (after the third video card)
      var kids=g.children;
      g.insertBefore(adCard,kids[Math.min(3,kids.length)]);
    }
    placeRandomMiddleBanner();
    pager(d.page,d.totalPages);
    try{bgScrape(d.items)}catch(e){}
  }catch(e){if(S){goHomeSoon("Search failed");return}$("grid").innerHTML='<div class="empty">Loading problem. <button onclick="location.reload()" style="margin-left:8px;padding:6px 14px;border:0;border-radius:8px;background:#ff315f;color:#fff;font-weight:700">Retry</button></div>'}
}
function pager(c,t){["pagerTop","pager"].forEach(function(id){var el=$(id);if(!el)return;el.innerHTML="";if(!t||t<=1)return;
function btn(txt,pg,dis,act){var b=document.createElement("button");b.textContent=txt;if(dis)b.disabled=true;if(act)b.classList.add("active");if(!dis&&!act)b.onclick=function(){load(pg);window.scrollTo({top:0,behavior:"smooth"})};el.appendChild(b)}
function dots(){var sp=document.createElement("span");sp.className="pg-dots";sp.textContent="…";el.appendChild(sp)}
btn("« Prev",c-1,c===1);
var st=Math.max(1,c-2),en=Math.min(t,st+4);if(en-st<4)st=Math.max(1,en-4);
if(st>1){btn("1",1);if(st>2)dots()}
for(var i=st;i<=en;i++)btn(String(i),i,false,i===c);
if(en<t){if(en<t-1)dots();btn(String(t),t)}
btn("Next »",c+1,c===t);
})}
if($("searchInput"))$("searchInput").value=S;
loadAds();

// ===== Search suggestions from video titles (10 at a time) =====
var SUG_TITLES=null,SUG_CANDS=null,SUG_LOADING=null;
function sugDecode(s){var d=document.createElement("textarea");d.innerHTML=String(s||"");return d.value}
function sugNorm(s){return String(s||"").toLowerCase().replace(/[\\s]+/g," ").trim()}
function sugBuild(titles){
  var seen={},out=[];
  titles.forEach(function(t){
    var words=sugDecode(t).replace(/[\\s]+/g," ").trim().split(" ").filter(Boolean);
    for(var i=0;i<words.length;i++){
      var text=words.slice(i).join(" ");var low=text.toLowerCase();
      if(seen[low])continue;seen[low]=1;
      out.push({text:text,low:low,wc:words.length-i,start:i===0?0:1,full:words.join(" ")});
    }
  });
  return out;
}
function sugLoad(){
  if(SUG_CANDS)return Promise.resolve(SUG_CANDS);
  if(SUG_LOADING)return SUG_LOADING;
  SUG_LOADING=(async function(){
    var titles=[];
    try{var c=sessionStorage.getItem("sug_titles_v1");if(c)titles=JSON.parse(c)}catch(e){}
    if(!titles.length){
      try{var r=await fetch(API_BASE+"/api/titles");if(r.ok){var d=await r.json();titles=d.titles||[]}}catch(e){}
      if(!titles.length){
        try{var pg=1;while(pg<60){var r2=await fetch(API_BASE+"/api/movies?page="+pg+"&noshuffle=1");var d2=await r2.json();(d2.items||[]).forEach(function(m){if(m.title)titles.push(m.title)});if(!d2.totalPages||pg>=d2.totalPages)break;pg++}}catch(e){}
      }
      try{sessionStorage.setItem("sug_titles_v1",JSON.stringify(titles))}catch(e){}
    }
    SUG_CANDS=sugBuild(titles);return SUG_CANDS;
  })();
  return SUG_LOADING;
}
function sugFind(q){
  var qn=sugNorm(q);if(!qn||!SUG_CANDS)return [];
  var k=qn.split(" ").length;
  var hits=SUG_CANDS.filter(function(c){return c.low.indexOf(qn)===0});
  function group(n){var cnt={},txt={};hits.forEach(function(c){var w=c.text.split(" ");if(w.length<n)return;var t=w.slice(0,n).join(" "),l=t.toLowerCase();cnt[l]=(cnt[l]||0)+1;if(!txt[l])txt[l]=t});return Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]||a.length-b.length}).map(function(l){return txt[l]})}
  var out=[],seen={};
  function add(t){var l=t.toLowerCase();if(seen[l]||out.length>=10)return;seen[l]=1;out.push({text:t})}
  // 1) one full word (prefer words with 4+ letters), e.g. "d" -> "dever"
  var ones=group(k);
  function lastLen(t){var w=t.split(" ");return w[w.length-1].length}
  var best=ones.filter(function(t){return lastLen(t)>=4})[0]||ones[0];
  if(best)add(best);
  // 2) that word + the next word, then other 2-word matches, e.g. "dever movie"
  var twos=group(k+1),bl=best?best.toLowerCase()+" ":"";
  twos.filter(function(t){return t.toLowerCase().indexOf(bl)===0}).forEach(add);
  twos.forEach(add);
  // 3) full titles
  var fulls=hits.slice().sort(function(a,b){return (a.start-b.start)||(a.full.length-b.full.length)});
  fulls.forEach(function(c){add(c.full)});
  ones.forEach(add);
  return out;
}
function initSuggest(inputId,onPick){
  var inp=document.getElementById(inputId);if(!inp)return;
  var form=inp.closest("form");if(!form)return;
  form.style.position="relative";form.style.overflow="visible";
  var box=document.createElement("div");
  box.className="sug-box";
  box.style.cssText="position:absolute;top:calc(100% + 6px);left:0;right:0;background:#161616;border:1px solid #393939;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.5);z-index:1000;max-height:380px;overflow-y:auto;display:none;text-align:left";
  form.appendChild(box);
  var items=[],sel=-1;
  function hide(){box.style.display="none";sel=-1}
  function mark(){Array.prototype.forEach.call(box.children,function(el,i){el.style.background=i===sel?"#2a2a2a":"transparent"})}
  function render(){
    var q=inp.value;items=sugFind(q);sel=-1;
    if(!items.length||form.classList.contains("search-hidden")){hide();return}
    var ql=sugNorm(q).length;box.innerHTML="";
    items.forEach(function(it,i){
      var d=document.createElement("div");
      d.style.cssText="padding:10px 14px;cursor:pointer;color:#ddd;font-size:14px;border-bottom:1px solid #222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
      d.innerHTML='<b style="color:#fff">'+esc(it.text.slice(0,ql))+'</b>'+esc(it.text.slice(ql));
      d.addEventListener("mousedown",function(e){e.preventDefault();pick(i)});
      box.appendChild(d);
    });
    box.style.display="block";
  }
  function pick(i){var it=items[i];if(!it)return;inp.value=it.text;hide();onPick(it.text)}
  inp.addEventListener("input",function(){sugLoad().then(render)});
  inp.addEventListener("focus",function(){sugLoad().then(function(){if(inp.value.trim())render()})});
  inp.addEventListener("blur",function(){setTimeout(hide,150)});
  inp.addEventListener("keydown",function(e){
    if(box.style.display==="none")return;
    if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(items.length-1,sel+1);mark()}
    else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(-1,sel-1);mark()}
    else if(e.key==="Enter"&&sel>=0){e.preventDefault();pick(sel)}
    else if(e.key==="Escape"){hide()}
  });
}

// ===== Home tabs (saved in database from admin) + back-to-top button =====
(function(){var st=document.createElement("style");st.textContent=".htabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.htabs::-webkit-scrollbar{display:none}.htabs:empty{display:none}.htabs a{flex:0 0 auto;padding:8px 15px;border-radius:20px;background:#1c1c1c;border:1px solid #333;color:#ddd;text-decoration:none;font-size:14px;white-space:nowrap}.htabs a:hover{border-color:#ff315f}.htabs a.active{background:#ff0040;border-color:#ff0040;color:#fff;font-weight:600}";document.head.appendChild(st)})();
async function loadHomeTabs(boxId,current,isHome){
  var box=$(boxId);if(!box)return;
  try{
    var r=await fetch(API_BASE+"/api/tabs");var d=await r.json();
    var tabs=(d.tabs||[]).filter(function(t){return t&&t.label&&t.search});
    if(!tabs.length)return;
    var cur=String(current||"").trim().toLowerCase();
    var html='<a href="/"'+(isHome&&!cur?' class="active"':'')+'>All</a>';
    tabs.forEach(function(t){var on=cur&&cur===String(t.search).trim().toLowerCase();html+='<a href="/?search='+encodeURIComponent(t.search)+'"'+(on?' class="active"':'')+'>'+esc(t.label)+'</a>'});
    box.innerHTML=html;
    var a=box.querySelector("a.active");if(a)box.scrollLeft=Math.max(0,a.offsetLeft-box.clientWidth/2+a.offsetWidth/2);
  }catch(e){}
}
(function(){
  var b=document.createElement("button");b.type="button";b.id="toTopBtn";b.setAttribute("aria-label","Back to top");b.textContent="↑";
  b.style.cssText="position:fixed;right:16px;bottom:22px;width:46px;height:46px;border-radius:50%;border:0;background:#ff0040;color:#fff;font-size:22px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer;z-index:9998;opacity:0;pointer-events:none;transition:opacity .25s";
  b.onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};
  document.body.appendChild(b);
  window.addEventListener("scroll",function(){var on=(window.scrollY||0)>500;b.style.opacity=on?"1":"0";b.style.pointerEvents=on?"auto":"none"},{passive:true});
})();
loadHomeTabs("homeTabs",S,true);
initSuggest("searchInput",function(){triggerSearch()});
loadAdFrameUrl().then(function(){load(1)});
</script><!--PARTNERS--></body></html>`;
}

// ═══════════════════════════════════════════════════════════
// 🎬 Watch Page
// ═══════════════════════════════════════════════════════════
async function watchPage(id, env) {
  let movie = null;
  if (id) {
    try {
      const response = await fetch(API_BASE + "/api/movie?id=" + encodeURIComponent(id), { headers: { "Accept": "application/json" } });
      if (response.ok) {
        const payload = await response.json();
        movie = payload && payload.movie ? cleanMovie(payload.movie) : null;
      }
    } catch (error) {
      console.error("Backend movie lookup failed:", error);
    }
  }
  if (!movie) return goHomePage(404);
  const [seoRelated, seoTabs] = await Promise.all([
    apiJson("/api/movies/related?id=" + encodeURIComponent(movie.id)).then(d => (d && d.items) || []).catch(() => []),
    getTabs()
  ]);
  // Decode common HTML entities before writing real, readable server-rendered text.
  const decodeEntities = value => String(value || "")
    .replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&period;/gi, ".").replace(/&comma;/gi, ",").replace(/&colon;/gi, ":")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(0x10FFFF, Number(n))))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(0x10FFFF, parseInt(n, 16))));
  const escHtml = value => String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const title = decodeEntities(movie.title || "Watch video").replace(/[\r\n\t]+/g, " ").trim().slice(0, 180) || "Watch video";
  const canonical = "https://adultmovie.top/watch?id=" + encodeURIComponent(movie.id);
  const rawDescription = decodeEntities(movie.description || movie.summary || movie.plot || "").replace(/[\r\n\t]+/g, " ").trim();
  const relTitles = seoRelated.slice(0, 3).map(m => decodeEntities(m.title || "").trim()).filter(Boolean);
  const viewsTxt = Number(movie.views) > 0 ? " " + Number(movie.views).toLocaleString("en-US") + " views." : "";
  const escMeta = escHtml;
  const seoW = seoWatchText(movie, title, seoTabs, seoRelated);
  // Unique SEO title + description per video (short titles get their category added).
  const seoWords = " " + title.toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  const seoAny = seoTabs.find(t => String(t.search || "").toLowerCase().split(/[^a-z0-9]+/).some(w => w.length > 2 && seoWords.indexOf(" " + w + " ") >= 0));
  const seoCat = (seoW.tabs && seoW.tabs[0] && seoW.tabs[0].label) || (seoAny && seoAny.label) || "";
  const seoH = seoHash(movie.id);
  const pageTitle = title.length >= 45 ? title + " | AdultMovie"
    : title.length >= 25 ? title + " - " + (seoCat ? seoCat + " " : "") + "HD Video | AdultMovie"
    : title + " - " + seoPick(["Free " + (seoCat || "Adult") + " Sex Video in HD", (seoCat || "Adult") + " Porn Video, Free HD Stream", "Watch Free " + (seoCat || "Adult") + " HD Porn"], seoH, 5) + " | AdultMovie";
  const descBase = (rawDescription || seoW.text.split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".").replace(/\ba adult\b/g, "an adult")).replace(/\s+/g, " ").trim();

  // Video details (filled in the background by the backend enricher: duration, tags, uploader, rating).
  const dSec = Number(movie.duration) || 0;
  const dTxt = dSec > 0 ? (dSec >= 3600 ? Math.floor(dSec / 3600) + ":" + String(Math.floor(dSec % 3600 / 60)).padStart(2, "0") : Math.floor(dSec / 60)) + ":" + String(dSec % 60).padStart(2, "0") : "";
  const dIso = dSec > 0 ? "PT" + Math.floor(dSec / 3600) + "H" + Math.floor(dSec % 3600 / 60) + "M" + (dSec % 60) + "S" : undefined;
  const dTags = Array.isArray(movie.tags) ? movie.tags.map(t => String(t).trim()).filter(t => t && t.length <= 30).slice(0, 12) : [];
  const dUp = String(movie.uploader || "").trim().slice(0, 60);
  const dRate = Number(movie.rating) > 0 ? Math.min(100, Math.round(Number(movie.rating))) : 0;
  const dTagNice = t => t.replace(/-/g, " ");
  const dSentence = (dTxt || dTags.length) ? (dTxt ? "This video runs " + dTxt + (dTags.length ? " and is tagged " + dTags.slice(0, 4).map(dTagNice).join(", ") : "") : "Tagged " + dTags.slice(0, 4).map(dTagNice).join(", ")) + "." : "";
  const detailsBox = (dTxt || dTags.length || dRate) ? `<div class="vdetails" style="margin-top:14px;background:#181818;border:1px solid #2a2a2a;border-radius:10px;padding:12px 14px;font-size:13px;color:#bbb;line-height:1.8"><h2 style="font-size:15px;color:#fff;margin-bottom:6px">Video details</h2>${dTxt ? `<div>⏱ Length: <b style="color:#eee">${dTxt}</b></div>` : ""}${dRate ? `<div>👍 Rating: <b style="color:#eee">${dRate}%</b></div>` : ""}${dTags.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">${dTags.map(t => `<a href="/?search=${encodeURIComponent(dTagNice(t))}" rel="nofollow" style="color:#ddd;background:#252525;border:1px solid #333;border-radius:14px;padding:3px 10px;text-decoration:none">#${escHtml(dTagNice(t))}</a>`).join("")}</div>` : ""}</div>` : "";
  const description = (descBase + (dSentence && descBase.length < 230 ? " " + dSentence : "")).slice(0, 300);
  const thumb = /^https:\/\//i.test(movie.thumbnail || "") ? selfThumb(movie.thumbnail) : "";
  const videoSchema = { "@context": "https://schema.org", "@type": "VideoObject", "name": title, "description": description, "thumbnailUrl": thumb ? [thumb] : undefined, "uploadDate": (function(){ const d = new Date(Number.isFinite(Number(movie.createdAt)) ? Number(movie.createdAt) : movie.createdAt); return movie.createdAt && !isNaN(d) ? d.toISOString() : undefined; })(), "duration": dIso, "embedUrl": "https://adultmovie.top/embed?id=" + encodeURIComponent(movie.id), "url": canonical, "isFamilyFriendly": false, "interactionStatistic": { "@type": "InteractionCounter", "interactionType": { "@type": "WatchAction" }, "userInteractionCount": Number(movie.views) || 0 } };
  const seoHead = `<title>${escMeta(pageTitle)}</title>
<meta name="description" content="${escMeta(description)}">
<meta name="robots" content="index,follow,max-image-preview:large"><meta name="rating" content="RTA-5042-1996-1400-1577-RTA">
<link rel="canonical" href="${escMeta(canonical)}">
<meta property="og:type" content="video.other"><meta property="og:site_name" content="AdultMovie">
<meta property="og:title" content="${escMeta(title)}"><meta property="og:description" content="${escMeta(description)}"><meta property="og:url" content="${escMeta(canonical)}">
${thumb ? `<meta property="og:image" content="${escMeta(thumb)}">` : ""}
<meta name="twitter:card" content="${thumb ? "summary_large_image" : "summary"}"><meta name="twitter:title" content="${escMeta(title)}"><meta name="twitter:description" content="${escMeta(description)}">
${thumb ? `<meta name="twitter:image" content="${escMeta(thumb)}">` : ""}
<script type="application/ld+json">${JSON.stringify(videoSchema).replace(/</g, "\u003c")}</script>`;
  const page = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">${seoHead}
<style>
*{margin:0;padding:0;box-sizing:border-box}body{font-family:system-ui,sans-serif;background:#0f0f0f;color:#eee}
header{background:#1a1a1a;padding:60px 24px 12px;border-bottom:2px solid #ff0040;display:flex;justify-content:center;align-items:center;gap:14px;position:sticky;top:0;z-index:100;flex-wrap:wrap;transition:transform .25s ease}header.nav-hidden{transform:translateY(-110%)}
header a.logo{color:#ff315f;font-size:23px;font-weight:800;text-decoration:none;white-space:nowrap;position:absolute;top:11px;left:14px;transform:none;letter-spacing:.2px;max-width:calc(100% - 190px);overflow:hidden;text-overflow:ellipsis}header a.back-btn{color:#fff;text-decoration:none;padding:9px 14px;background:#292929;border:1px solid #444;border-radius:9px;font-size:14px;white-space:nowrap;position:absolute;right:18px;top:10px}.watch-search-toggle{position:absolute;right:112px;top:8px;width:44px;height:42px;border:1px solid #444;background:#292929;color:#fff;border-radius:10px;font-size:24px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2}.watch-search{flex:0 1 560px;width:100%;max-width:560px;min-width:220px;height:42px;display:flex;align-items:center;gap:8px;padding:4px 5px 4px 13px;background:#111;border:1px solid #393939;border-radius:12px}.watch-search:focus-within{border-color:#ff315f;box-shadow:0 0 0 3px rgba(255,0,64,.14)}.watch-search input{width:100%;min-width:0;height:32px;background:transparent;border:0;color:#fff;outline:none;font-size:14px}.watch-search input::placeholder{color:#888}.watch-search button{height:34px;padding:0 16px;background:linear-gradient(135deg,#ff315f,#e6003b);color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer}.watch-search{transition:opacity .22s ease,transform .22s ease}.watch-search.search-hidden{opacity:0;transform:translateY(-12px);pointer-events:none;max-height:0;height:0;padding-top:0;padding-bottom:0;border-width:0;margin:0;overflow:hidden;visibility:hidden}@media(max-width:650px){header{padding:60px 14px 12px}.watch-search{order:3;flex-basis:100%;max-width:none}header a.back-btn{right:10px;top:10px;padding:7px 9px;font-size:12px}.watch-search-toggle{right:100px;top:8px;width:40px;height:40px}.wrap{margin-top:16px}}
.wrap{max-width:1000px;margin:24px auto;padding:0 16px}
.player-wrap{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;max-width:860px;margin:0 auto}
.player{width:100%;height:100%;position:relative}.player video{width:100%;height:100%;border:0;display:block;object-fit:contain;background:#000}
.loader-box{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#000;z-index:10}
.spinner{width:50px;height:50px;border:5px solid rgba(255,0,64,.2);border-top-color:#ff0040;border-radius:50%;animation:spin 1s linear infinite;margin-bottom:15px}
@keyframes spin{to{transform:rotate(360deg)}}.loader-text{color:#ff0040;font-size:14px;font-weight:bold;letter-spacing:1px;text-align:center;padding:0 20px}
.title{margin-top:18px;font-size:20px;font-weight:700;line-height:1.4}.seo-description{margin-top:10px;color:#bbb;font-size:14px;line-height:1.7}.meta{margin-top:10px;display:flex;gap:16px;flex-wrap:wrap;align-items:center;color:#aaa;font-size:14px}
.meta .views{color:#ff9800;font-weight:600}.ad{margin:20px 0;text-align:center;overflow:hidden}
.section-title{margin:32px 0 16px;font-size:18px;font-weight:700;color:#fff;display:flex;align-items:center;gap:10px}
.section-title:before{content:"";width:4px;height:22px;background:#ff0040;border-radius:2px}
.related-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));margin-bottom:30px}
.rcard{background:#1c1c1c;border-radius:8px;overflow:hidden;cursor:pointer;transition:.25s;color:#eee;text-decoration:none;display:block}
.rcard:hover{transform:translateY(-4px);box-shadow:0 8px 20px rgba(255,0,64,.3)}
.rthumb{width:100%;aspect-ratio:16/9;background:#333 center/cover no-repeat}.rinfo{padding:10px}
.rinfo h4{font-size:13px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.rinfo .rviews{font-size:11px;color:#888;margin-top:4px}
.trending-side{display:grid;gap:12px;margin-bottom:30px}.tcard{display:flex;gap:12px;background:#1c1c1c;border-radius:8px;padding:8px;color:#eee;text-decoration:none}
.tcard:hover{background:#252525}.tthumb{width:120px;aspect-ratio:16/9;border-radius:6px;background:#333 center/cover no-repeat;flex-shrink:0;position:relative}
.tthumb .tnum{position:absolute;top:4px;left:4px;background:rgba(255,0,64,.9);color:#fff;font-size:11px;font-weight:bold;padding:2px 6px;border-radius:4px}
.tinfo{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}.tinfo h4{font-size:14px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;margin-bottom:4px}
.tinfo .tviews{font-size:12px;color:#888}
.video-error{display:none;position:absolute;inset:0;background:rgba(0,0,0,.9);z-index:15;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px}
.video-error.show{display:flex}.video-error h3{color:#ff0040;font-size:18px;margin-bottom:10px}
.video-error p{color:#ccc;font-size:14px;margin-bottom:16px;max-width:400px}
.video-error button{background:#ff0040;color:#fff;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:bold}
.ad-overlay{position:absolute;inset:0;background:rgba(0,0,0,.95);z-index:99;display:none;flex-direction:column;align-items:center;justify-content:center}
.ad-overlay.show{display:flex}.ad-iframe-box{width:100%;height:100%;border:none;background:#fff;position:absolute;top:0;left:0;z-index:1}
.ad-controls{position:absolute;bottom:20px;right:20px;z-index:100;display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.ad-timer{background:rgba(0,0,0,0.8);color:#fff;padding:8px 15px;border-radius:20px;font-size:14px;font-weight:bold;border:1px solid #555}
.ad-close{background:#ff0040;color:#fff;padding:12px 24px;border-radius:6px;font-size:15px;font-weight:bold;border:none;cursor:pointer;display:none;box-shadow:0 4px 15px rgba(255,0,64,0.5)}
.ad-close.show{display:block}.ad-close:hover{background:#d10035}
.ad-skip{position:absolute;top:20px;right:20px;z-index:100;background:rgba(0,0,0,.7);color:#fff;padding:8px 16px;border-radius:6px;font-size:12px;border:1px solid #555;cursor:pointer;display:none}
.ad-skip.show{display:block}.ad-skip:hover{background:#333}
@media(max-width:768px){.title{font-size:16px}.related-grid{grid-template-columns:repeat(2,1fr)}}
.quality-bar{position:absolute;right:12px;top:12px;z-index:30;display:flex;gap:8px;align-items:center;background:rgba(0,0,0,.75);padding:7px 9px;border-radius:8px}
.quality-bar select,.quality-bar button{background:#222;color:#fff;border:1px solid #555;border-radius:5px;padding:7px;font-size:12px}
.quality-bar button{cursor:pointer}
.dl-row{max-width:860px;margin:10px auto 0;display:none;align-items:center;gap:12px;flex-wrap:wrap}.dl-btn{background:#ff0040;color:#fff;border:0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:none}.dl-btn:active{transform:scale(.97)}.dl-uhd{background:#222;border:1px solid #ff0040}.dl-note{color:#888;font-size:12px}
.amp{position:absolute;inset:0;z-index:9;font-family:system-ui,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.amp-tap{position:absolute;inset:0 0 64px 0}.amp-big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:rgba(255,255,255,.9);font-size:22px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:none;transition:opacity .25s}.amp-idle .amp-big{opacity:0;pointer-events:none}.amp-bar{position:absolute;left:0;right:0;bottom:0;padding:22px 10px 6px;background:linear-gradient(transparent,rgba(0,0,0,.85));transition:opacity .25s}.amp-row{display:flex;align-items:center;gap:4px}.amp-sp{flex:1}.amp-btn{background:none;border:0;color:#fff;font-size:15px;font-weight:700;min-width:36px;height:36px;padding:0 6px;border-radius:6px;cursor:pointer}.amp-btn:hover{background:rgba(255,255,255,.12)}.amp-time{color:#ddd;font-size:12px;margin-left:4px;white-space:nowrap}.amp-seek{position:relative;height:18px;cursor:pointer;touch-action:none;margin:0 6px}.amp-seek:before,.amp-buf,.amp-prog{content:"";position:absolute;left:0;top:7px;height:4px;border-radius:2px}.amp-seek:before{right:0;background:rgba(255,255,255,.25)}.amp-buf{background:rgba(255,255,255,.45);width:0}.amp-prog{background:#ff0040;width:0}.amp-knob{position:absolute;top:3px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#ff0040;left:0;transform:scale(.8);transition:transform .15s}.amp-seek:hover .amp-knob,.amp-seek.drag .amp-knob{transform:scale(1.25)}.amp-tip{position:absolute;bottom:20px;transform:translateX(-50%);background:rgba(0,0,0,.85);color:#fff;font-size:11px;padding:2px 6px;border-radius:4px;display:none;white-space:nowrap}.amp-seek:hover .amp-tip,.amp-seek.drag .amp-tip{display:block}.amp-flash{position:absolute;top:50%;transform:translateY(-50%);color:#fff;background:rgba(0,0,0,.55);padding:10px 16px;border-radius:30px;font-weight:700;font-size:15px;opacity:0;pointer-events:none}.amp-l{left:12%}.amp-r{right:12%}.amp-flash.on{animation:ampf .6s ease}@keyframes ampf{0%{opacity:0}20%{opacity:1}100%{opacity:0}}.amp-msg{position:absolute;top:14px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fff;font-size:13px;padding:6px 12px;border-radius:6px;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}.amp-msg.on{opacity:1}.amp-idle .amp-bar,.amp-idle .quality-bar{opacity:0;pointer-events:none}.amp-idle{cursor:none}.quality-bar{display:none!important}.amp-menu{position:absolute;right:52px;bottom:52px;background:rgba(20,20,20,.95);border:1px solid #333;border-radius:8px;overflow:hidden;display:none;z-index:5}.amp-menu.open{display:block}.amp-menu button{display:block;width:100%;background:none;border:0;color:#ddd;font-size:13px;padding:9px 18px;text-align:left;cursor:pointer}.amp-menu button.on{color:#ff315f;font-weight:700}.amp-menu button:hover{background:#2a2a2a}.amp-q{font-size:12px;border:1px solid rgba(255,255,255,.5);height:24px;min-width:0;padding:0 6px;border-radius:4px}.amp-ind{position:absolute;top:40%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.6);color:#fff;font-size:15px;font-weight:700;padding:8px 14px;border-radius:20px;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}.amp-ind.on{opacity:1}.amp-tap{touch-action:pan-y}.player-wrap:fullscreen .amp-tap,.player-wrap:-webkit-full-screen .amp-tap{touch-action:none}.player video{transform-origin:center;transition:transform .05s}.player{overflow:hidden}.player-wrap:fullscreen,.player-wrap:-webkit-full-screen{max-width:none;border-radius:0;width:100%;height:100%;aspect-ratio:auto}@media (max-width:480px){.amp-btn{min-width:30px;font-size:13px;padding:0 4px}.amp-time{font-size:11px}#ampBack,#ampFwd{display:none}}
</style></head><body><script>${PX_JS}</script><script>${CT_JS}</script>
<header><a href="https://adultmovie.top/" class="logo">AdultMovie.top</a><button type="button" class="watch-search-toggle" id="watchSearchToggle" aria-label="Open search" aria-expanded="false" onclick="toggleWatchSearch()">⌕</button><form class="watch-search search-hidden" onsubmit="event.preventDefault();searchVideos()"><input id="watchSearchInput" type="search" autocomplete="off" placeholder="Search videos by title..." aria-label="Search videos"><button type="submit">Search</button></form><a href="https://adultmovie.top/" class="back-btn">← Home</a></header>
<div class="wrap">
<div class="player-wrap" id="playerWrap">
<div class="ad-overlay" id="adOverlay">
<button class="ad-skip" id="adSkipBtn" onclick="closeAd()">Skip Ad ▶</button>
<div class="ad-controls"><div class="ad-timer" id="adTimer">Loading...</div><button class="ad-close" id="adCloseBtn" onclick="closeAd()">✖ Close Ad & Play</button></div>
</div>
<div class="loader-box" id="loadingBox">${thumb ? `<img src="${escMeta(thumb)}" alt="${escMeta(title)}" width="640" height="360" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.35">` : ""}<div class="spinner" style="position:relative"></div><div class="loader-text" id="loaderText" style="position:relative">Loading Video...</div></div>
<div class="player" id="pb" style="display:none;"></div>
<div class="quality-bar" id="qualityBar" style="display:none"><select id="qualitySelect" aria-label="Video quality"><option value="hls">Ultra HD</option><option value="hd">HD</option></select></div>
<div class="video-error" id="videoError"><h3>⚠️ Video Not Loading</h3><p>Try reloading or pick another video.</p><button onclick="location.reload()">🔄 Reload</button></div>
</div>
<div class="dl-row" id="dlRow"><button type="button" class="dl-btn" onclick="ampDownload(this)">⬇ Download HD</button><button type="button" class="dl-btn dl-uhd" onclick="ampDownload(this,'uhd')">⬇ Ultra HD</button><span class="dl-note">Free download from AdultMovie.top</span></div>
<h1 class="title" id="t">${escHtml(title)}</h1>
<p class="seo-description">${escHtml(seoW.text)}${dSentence ? " " + escHtml(dSentence) : ""}</p>${detailsBox}${seoW.tabs.length ? `<p class="seo-description">Tags: ${seoW.tabs.map(t => `<a href="/tag/${tagSlug(t.label)}" style="color:#ff6b8a">${escHtml(t.label)}</a>`).join(", ")}</p>` : ""}
<div class="meta" id="metaBar"></div>
<div id="watchTabs" class="htabs" style="margin-top:12px"></div>
<div id="watchTopAd" style="height:0;margin:0;overflow:hidden"></div>
<div class="ad" id="adBox"></div>
<div class="ad" id="watchSponsorAd"></div>
<div class="section-title">🎬 You May Also Like</div>
<div class="related-grid" id="relatedGrid">${seoRelated.slice(0, 16).map(m => `<a class="rcard" href="/watch?id=${encodeURIComponent(m.id)}"><div class="rthumb" style="background-image:url('${escHtml(String(m.thumbnail || "").replace(/'/g, "%27"))}')"></div><div class="rinfo"><h4>${escHtml(decodeEntities(m.title || ""))}</h4></div></a>`).join("")}</div>
${seoTabs.length ? `<nav class="seo-cats" style="margin:10px 0 24px;display:flex;flex-wrap:wrap;gap:8px"><span style="color:#888;font-size:13px;align-self:center">Categories:</span>${seoTabs.map(t => `<a href="/tag/${tagSlug(t.label)}" style="color:#ddd;background:#222;border:1px solid #333;border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none">${escHtml(t.label)}</a>`).join("")}</nav>` : ""}
<div class="ad" id="watchFooterAd"></div>
<div id="adFrameBottom" style="display:none;width:100%;height:1600px;position:relative;overflow:hidden;background:#f9f9f9;margin:30px 0 20px;border-radius:10px;"></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js"></script>
<script>
var API_BASE="https://cc.rexo.top";var DIRECT_API=API_BASE;(function(){var of=window.fetch.bind(window);window.fetch=function(u,o){if(typeof u==="string"&&u.indexOf(DIRECT_API+"/api/")===0&&u.indexOf("/api/stream")<0){return of(u,o).catch(function(){return of(u.slice(DIRECT_API.length),o)})}return of(u,o)}})();
function $(i){return document.getElementById(i)}
function toggleWatchSearch(){var f=$("watchSearchInput").closest("form"),b=$("watchSearchToggle"),closed=f.classList.toggle("search-hidden");b.setAttribute("aria-expanded",String(!closed));b.setAttribute("aria-label",closed?"Open search":"Close search");if(!closed)setTimeout(function(){$("watchSearchInput").focus()},220)}
function searchVideos(){var q=$("watchSearchInput").value.trim();var u=new URL("https://adultmovie.top/");if(q)u.searchParams.set("search",q);location.href=u.pathname+u.search;}
(function(){var lastY=window.scrollY||0,ticking=false;window.addEventListener("scroll",function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){var y=window.scrollY||0,nav=document.querySelector("header");if(nav){if(y<40||y<lastY-3)nav.classList.remove("nav-hidden");else if(y>lastY+3)nav.classList.add("nav-hidden")}lastY=y;ticking=false})},{passive:true})})();
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}
function fmt(n){n=parseInt(n)||0;if(n>=1e6)return(n/1e6).toFixed(1)+"M";if(n>=1e3)return(n/1e3).toFixed(1)+"K";return n}
function markWatched(id){try{var a=JSON.parse(localStorage.getItem("watched_ids")||"[]");var s=String(id);if(a.indexOf(s)===-1)a.push(s);if(a.length>500)a=a.slice(-500);localStorage.setItem("watched_ids",JSON.stringify(a))}catch(e){}}
function injectAds(id,code){var c=$(id);if(!c)return;c.innerHTML="";var t=document.createElement("div");t.innerHTML=code;var sc=[];Array.from(t.childNodes).forEach(function(n){if(n.tagName==="SCRIPT"){var s=document.createElement("script");if(n.src)s.src=n.src;else s.textContent=n.textContent;sc.push(s)}else{c.appendChild(n.cloneNode(true))}});sc.forEach(function(s){c.appendChild(s)})}
var id=new URLSearchParams(location.search).get("id");
var movieData=null,retryCount=0,maxRetries=3,adTimerInterval=null,adEndsAt=0,videoReady=false,videoEl=null,adClosed=false;


function hiddenIframe(url){
  return new Promise(function(resolve){
    var ifr=document.createElement("iframe");
    ifr.style.cssText="position:fixed;top:0;left:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-9999";
    ifr.src=url;var done=false;
    var timer=setTimeout(function(){if(done)return;done=true;try{document.body.removeChild(ifr)}catch(e){};resolve(null)},2000);
    ifr.onload=function(){
      if(done)return;
      setTimeout(function(){
        try{
          var doc=ifr.contentDocument||ifr.contentWindow.document;
          if(!doc)throw new Error("no doc");
          var html=doc.documentElement.outerHTML;
          if(!html||html.length<100)throw new Error("empty");
          done=true;clearTimeout(timer);try{document.body.removeChild(ifr)}catch(e){};resolve(html)
        }catch(e){done=true;clearTimeout(timer);try{document.body.removeChild(ifr)}catch(e2){};resolve(null)}
      },800)
    };
    document.body.appendChild(ifr)
  })
}
function extractVideoUrlsClient(html){
  function grab(name){
    var p=html.indexOf(name);if(p<0)return "";
    var a=html.indexOf("(",p);if(a<0)return "";
    var q=html.indexOf("'",a);var d='"';
    if(q<0){q=html.indexOf('"',a);d='"'}else d="'";
    if(q<0)return "";
    var e=html.indexOf(d,q+1);if(e<0)return "";
    return html.slice(q+1,e).replace(/&amp;/g,"&");
  }
  var hd=grab("setVideoUrlHigh"),hls=grab("setVideoHLS");
  return {hd:hd.indexOf(".m3u8")>=0?"":hd,hls:hls};
}
async function fetchHtmlBrowserClient(url){
  var ifrPromise=hiddenIframe(url);
  var proxies=[
    {pre:"https://api.allorigins.win/raw?url=",hdr:{}},
    {pre:"https://corsproxy.io/?url=",hdr:{}},
    {pre:"https://r.jina.ai/",hdr:{"Accept":"text/plain","X-Return-Format":"html"}}
  ];
  var proxyPromises=proxies.map(function(p){
    return fetch(p.pre+encodeURIComponent(url),{headers:p.hdr})
      .then(function(r){return r.ok?r.text():null})
      .then(function(t){return (t&&t.length>200&&(t.indexOf("setVideoUrl")>-1||t.indexOf("setVideoHLS")>-1||t.indexOf(".mp4")>-1||t.indexOf(".m3u8")>-1))?t:null})
      .catch(function(){return null});
  });
  var allPromises=[ifrPromise].concat(proxyPromises);
  return new Promise(function(resolve){
    var done=false;
    allPromises.forEach(function(p){
      p.then(function(h){
        if(done)return;
        if(h&&h.length>200&&(h.indexOf("setVideoUrl")>-1||h.indexOf("setVideoHLS")>-1||h.indexOf(".mp4")>-1||h.indexOf(".m3u8")>-1)){
          done=true;resolve(h);
        }
      }).catch(function(){});
    });
    setTimeout(function(){if(!done){done=true;resolve(null)}},4000);
  });
}
async function scrapeLinksFromSources(movie){
  // 1st try Embed URL, then fall back to the optional Watch Page URL
  var srcs=[movie.embedUrl,movie.watchUrl].filter(function(x){return !!x});
  for(var i=0;i<srcs.length;i++){
    try{
      var html=await fetchHtmlBrowserClient(srcs[i]);
      if(!html)continue;
      var l=extractVideoUrlsClient(html);
      if(l.hd||l.hls)return l;
    }catch(e){}
  }
  return null;
}
async function silentScrape(movie){
  if(!movie||(!movie.embedUrl&&!movie.watchUrl))return false;
  var needs=!movie.contentUrl||(movie.urlExpiry&&Date.now()>movie.urlExpiry-60000);
  if(!needs)return false;
  try{
    var links=await scrapeLinksFromSources(movie);
    if(!links)return false;
    var r=await fetch(API_BASE + "/api/silent-refresh",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:movie.id,videoUrl:links.hd,hlsUrl:links.hls})});
    var d=await r.json();
    if(d&&d.ok){if(links.hd){movie.contentUrl=links.hd;movie.videoUrl=links.hd}if(links.hls)movie.hlsUrl=links.hls;return true}
    return false;
  }catch(e){return false}
}

var adConfigCache=null;
var adConfigTime=0;
async function getAdConfigFast(){
  var isAdmin=!!localStorage.getItem("admin_token");
  if(isAdmin)return null;
  var now=Date.now();
  if(adConfigCache!==null&&(now-adConfigTime)<300000)return adConfigCache;
  try{
    var r=await fetch(API_BASE + "/api/interval-link");
    var d=await r.json();
    adConfigCache=d;
    adConfigTime=now;
    return d;
  }catch(e){return null}
}

function showAdWithContent(adUrl){
  var overlay=$("adOverlay");
  if(!overlay)return;
  overlay.classList.add("show");
  var ifr=document.createElement("iframe");
  ifr.className="ad-iframe-box";
  ifr.src=adUrl;
  ifr.scrolling="no";
  ifr.allow="autoplay; fullscreen";
  ifr.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads allow-top-navigation-by-user-activation allow-pointer-lock allow-presentation");
  overlay.insertBefore(ifr,overlay.firstChild);
  var totalSecs=7;
  adEndsAt=Date.now()+totalSecs*1000;
  $("adTimer").style.display="";
  $("adTimer").textContent=totalSecs+"s";
  $("adCloseBtn").classList.remove("show");
  $("adSkipBtn").classList.remove("show");
  setTimeout(function(){
    if(!videoReady)$("adSkipBtn").classList.add("show");
  },4000);
  adTimerInterval=setInterval(function(){
    var left=Math.ceil((adEndsAt-Date.now())/1000);
    if(left<=0){
      clearInterval(adTimerInterval);
      if(videoReady){closeAd()}
      else{$("adTimer").textContent="Loading...";$("adSkipBtn").classList.add("show");$("adCloseBtn").classList.add("show")}
    }else{$("adTimer").textContent=left+"s"}
  },200);
}

function closeAd(){
  if(adClosed)return;
  adClosed=true;
  $("adOverlay").classList.remove("show");
  var ifr=$("adOverlay").querySelector("iframe");
  if(ifr)ifr.remove();
  if(adTimerInterval)clearInterval(adTimerInterval);
  if(videoEl)videoEl.play().catch(function(){});
}

async function loadData(){
  if(!id){$("t").textContent="No ID";return}
  getAdConfigFast().then(function(cfg){
    if(cfg&&cfg.url&&cfg.url.trim())showAdWithContent(cfg.url.trim());
  });
  try{
    var r=await fetch(API_BASE + "/api/movie?id="+id);
    if(!r.ok)throw new Error("Not found");
    var d=await r.json();
    movieData=d.movie;
    document.title=movieData.title;
    $("t").textContent=movieData.title;
    renderMeta();
    markWatched(movieData.id);
    var needsScrape=!movieData.contentUrl || !movieData.hlsUrl;
    if(movieData.urlExpiry && Date.now()>(movieData.urlExpiry-60000))needsScrape=true;
    if(needsScrape && (movieData.embedUrl||movieData.watchUrl)){
      $("loadingBox").style.display="flex";
      $("loaderText").textContent="Loading Video...";
      silentScrape(movieData).finally(function(){playVideo()});
    } else playVideo();
    loadRelated();
  }catch(e){
    $("t").textContent="Video Not Found";
    setTimeout(function(){location.replace("/")},1000);
    $("loadingBox").style.display="none";
    $("videoError").classList.add("show");
    $("adOverlay").classList.remove("show");
    var ifr2=$("adOverlay").querySelector("iframe");
    if(ifr2)ifr2.remove();
  }
}


function trackView(){if(!movieData)return;fetch(API_BASE + "/api/movies/track-view",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:movieData.id})}).then(function(r){return r.json()}).then(function(d){if(d.success&&d.views){movieData.views=d.views;renderMeta()}}).catch(function(){})}
function renderMeta(){if(!movieData)return;$("metaBar").innerHTML='<span class="views">👁️ '+fmt(movieData.views||0)+' views</span>'}
async function loadRelated(){if(!id)return;try{var r=await fetch(API_BASE + "/api/movies/related?id="+encodeURIComponent(id));if(!r.ok)throw new Error("Related request failed");var d=await r.json();var g=$("relatedGrid");g.innerHTML="";if(!d.items||!d.items.length){g.innerHTML='<p style="color:#777">No similar videos found</p>';return}d.items.forEach(function(m){var a=document.createElement("a");a.className="rcard";a.href="/watch?id="+encodeURIComponent(m.id);a.style.position="relative";var s=m.thumbnail?"background-image:url('"+String(m.thumbnail).replace(/'/g,"%27")+"')":"";var _d=(function(x){x=Math.round(Number(x)||0);if(x<=0)return"";var h=Math.floor(x/3600),mm=Math.floor(x%3600/60),ss=x%60;return(h?h+":"+(mm<10?"0":""):"")+mm+":"+(ss<10?"0":"")+ss})(m.duration);a.innerHTML='<div class="rthumb" style="position:relative;'+s+'">'+(_d?'<span style="position:absolute;bottom:5px;right:5px;background:rgba(0,0,0,.8);color:#fff;font-size:11px;font-weight:700;padding:2px 5px;border-radius:4px;z-index:3">'+_d+'</span>':'')+'</div><div class="rinfo"><h4>'+esc(m.title||"")+'</h4><div class="rviews">👁 '+fmt(m.views||0)+'</div></div>';var v=null,t=null;function start(){if(v||!m.previewUrl)return;v=document.createElement("video");v.muted=true;v.loop=true;v.playsInline=true;v.preload="metadata";v.src=m.previewUrl;v.style.cssText="position:absolute;inset:0;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:#000";v.onerror=function(){if(v){v.remove();v=null}};a.querySelector(".rthumb").appendChild(v);v.play().catch(function(){})}function stop(){if(t){clearTimeout(t);t=null}if(v){v.pause();v.remove();v=null}}a.addEventListener("mouseenter",function(){if(m.previewUrl)t=setTimeout(start,350)});a.addEventListener("mouseleave",stop);a.addEventListener("touchstart",function(){start();setTimeout(stop,4000)},{passive:true});g.appendChild(a)})}catch(e){var g=$("relatedGrid");if(g)g.innerHTML='<p style="color:#999">Could not load similar videos</p>'}}
async function loadTrending(){try{var r=await fetch(API_BASE + "/api/movies/trending");var d=await r.json();var g=$("trendingList");g.innerHTML="";if(!d.items)return;d.items.forEach(function(m,i){var a=document.createElement("a");a.className="tcard";a.href="/watch?id="+m.id;var s=m.thumbnail?"background-image:url('"+m.thumbnail+"')":"";a.innerHTML='<div class="tthumb" style="'+s+'"><div class="tnum">#'+(i+1)+'</div>'+(function(t){return t?'<span style="position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,.8);color:#fff;font-size:10px;font-weight:700;padding:1px 4px;border-radius:3px">'+t+'</span>':''})((function(x){x=Math.round(Number(x)||0);if(x<=0)return"";var h=Math.floor(x/3600),mm=Math.floor(x%3600/60),ss=x%60;return(h?h+":"+(mm<10?"0":""):"")+mm+":"+(ss<10?"0":"")+ss})(m.duration))+'</div><div class="tinfo"><h4>'+esc(m.title)+'</h4><div class="tviews">👁 '+fmt(m.views||0)+' views</div></div>';g.appendChild(a)})}catch(e){}}

async function loadBottomAdFrame(){
  if(localStorage.getItem("admin_token"))return;
  try{
    var r=await fetch(API_BASE + "/api/ad-frame");
    var d=await r.json();
    if(!d.url||!d.url.trim())return;
    var box=$("adFrameBottom");
    if(!box)return;
    var ifr=document.createElement("iframe");
    ifr.src=d.url.trim();
    ifr.style.cssText="width:100%;height:100%;border:0;display:block;";
    ifr.setAttribute("loading","eager");
    ifr.setAttribute("referrerpolicy","no-referrer-when-downgrade");
    ifr.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads allow-pointer-lock allow-presentation allow-orientation-lock allow-storage-access-by-user-activation");
    ifr.setAttribute("allow","accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen");
    ifr.setAttribute("allowfullscreen","");
    box.appendChild(ifr);
    box.style.display="block";
    var loaded=false;
    ifr.addEventListener("load",function(){loaded=true;});
    var tries=0;
    var tm=setInterval(function(){
      if(loaded||tries>3){clearInterval(tm);return}
      tries++;ifr.src=ifr.src;
    },9000);
  }catch(e){}
}

async function playVideo(){
  if(!movieData)return;
  $("pb").style.display="block";
  $("videoError").classList.remove("show");
  $("loadingBox").style.display="flex";
  $("loaderText").textContent="Loading video...";
  retryCount=0;
  playContent();
}

var activeHls=null,activeQuality="hd";
var activeHls=null,activeQuality="hd";
function playContent(){
  var pb=$("pb");pb.innerHTML="";
  var v=document.createElement("video");
  var hasUltra=!!(movieData&&movieData.hlsUrl)&&retryCount===0;
  activeQuality=hasUltra?"hls":"hd";
  v.controls=false;v.autoplay=false;v.playsInline=true;v.preload="auto";
  v.style.cssText="width:100%;height:100%;object-fit:contain;background:#000";
  videoEl=v;
  var finished=false;
  function finish(state){
    if(finished)return;finished=true;
    if(state==="ok"){
      $("loadingBox").style.display="none";videoReady=true;try{$("dlRow").style.display="flex"}catch(e){}
      if(adClosed||!$("adOverlay").classList.contains("show"))v.play().catch(function(){});
    } else if(state==="retry"){
      if(retryCount>=maxRetries){$("adOverlay").classList.remove("show");if(movieData){silentScrape(movieData).then(function(ok){if(ok){showVideoError();setTimeout(function(){location.reload()},100)}else showVideoError()})}else showVideoError();return}
      retryCount++;$("loadingBox").style.display="flex";$("loaderText").textContent="Loading video...";
      setTimeout(function(){playContent()},800);
    } else showVideoError();
  }
  v.onerror=function(){finish("retry")};v.onloadeddata=function(){finish("ok")};v.oncanplay=function(){finish("ok")};
  setTimeout(function(){if(!finished&&v.readyState<2)finish("retry")},10000);
  attachRecovery(v);
  pb.appendChild(v);try{amSkin(v)}catch(e){v.controls=true}trackView();
  var qs=$("qualitySelect");
  var hasHD=!!(movieData&&movieData.contentUrl);
  var hasHLS=hasUltra;
  $("qualityBar").style.display=(movieData&&movieData.hlsUrl)?"flex":"none";
  qs.value=hasHLS?"hls":"hd";
  qs.onchange=function(){switchQuality(qs.value)};
  if(activeHls){try{activeHls.destroy()}catch(e){}activeHls=null}
  if(hasHLS){
    if(v.canPlayType("application/vnd.apple.mpegurl")){v.src=hlsSrc();v.load()}
    else if(window.Hls&&Hls.isSupported()){
      activeHls=new Hls({enableWorker:true});
      watchHlsErrors(activeHls);
      activeHls.loadSource(hlsSrc());
      activeHls.attachMedia(v);
    }else{
      activeQuality="hd";
      qs.value="hd";
      v.src=streamSrc();
      v.load();
    }
  }else{
    v.src=streamSrc();
    v.load();
  }
  try{fetch(API_BASE + "/api/ads").then(function(r){return r.json()}).then(function(ad){if(localStorage.getItem("admin_token"))return;if(ad.top)injectAds("watchTopAd",ad.top);if(ad.middle)injectAds("adBox",ad.middle);if(ad.sponsor)injectAds("watchSponsorAd",ad.sponsor);if(ad.footer)injectAds("watchFooterAd",ad.footer);else if(ad.code)injectAds("watchFooterAd",ad.code)})}catch(e){}
}
// ===== AM custom player skin =====
function ampFmt(s){s=Math.max(0,Math.floor(s||0));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+(m<10?"0":""):"")+m+":"+(x<10?"0":"")+x}
function amSkin(v){
  var pb=$("pb"),wrap=$("playerWrap");if(!pb||!wrap)return;
  var old=document.getElementById("ampUI");if(old)old.remove();
  var ui=document.createElement("div");ui.id="ampUI";ui.className="amp";
  ui.innerHTML='<div class="amp-tap" id="ampTap"></div>'
   +'<div class="amp-flash amp-l" id="ampFL">⏪ 10s</div><div class="amp-flash amp-r" id="ampFR">10s ⏩</div>'
   +'<div class="amp-msg" id="ampMsg"></div>'
   +'<button class="amp-big" id="ampBig" aria-label="Play">▶</button>'
   +'<div class="amp-bar">'
   +'<div class="amp-seek" id="ampSeek"><div class="amp-buf" id="ampBuf"></div><div class="amp-prog" id="ampProg"></div><div class="amp-knob" id="ampKnob"></div><div class="amp-tip" id="ampTip">0:00</div></div>'
   +'<div class="amp-row">'
   +'<button class="amp-btn" id="ampPlay" aria-label="Play">▶</button>'
   +'<button class="amp-btn" id="ampBack" aria-label="Back 10 seconds">-10</button>'
   +'<button class="amp-btn" id="ampFwd" aria-label="Forward 10 seconds">+10</button>'
   +'<button class="amp-btn" id="ampMute" aria-label="Mute">🔊</button>'
   +'<span class="amp-time" id="ampTime">0:00 / 0:00</span>'
   +'<span class="amp-sp"></span>'
   +'<button class="amp-btn" id="ampSpeed" aria-label="Speed">1x</button>'
   +'<button class="amp-btn" id="ampDl" aria-label="Download">⬇</button>'
   +'<button class="amp-btn" id="ampFs" aria-label="Fullscreen">⛶</button>'
   +'</div></div>';
  pb.appendChild(ui);
  var g=function(i){return document.getElementById(i)};
  var hideT=null,lastTap=0,tapT=null,dragging=false,id=movieData&&movieData.id,posKey="am_pos_"+id,saveT=0;
  function setIcons(){var p=v.paused;g("ampPlay").textContent=p?"▶":"❚❚";g("ampBig").textContent=p?"▶":"❚❚";g("ampBig").style.display=p?"flex":"none";g("ampMute").textContent=(v.muted||v.volume===0)?"🔇":"🔊"}
  function show(){wrap.classList.remove("amp-idle");if(hideT)clearTimeout(hideT);hideT=setTimeout(function(){if(!v.paused&&!dragging)wrap.classList.add("amp-idle")},3000)}
  function toggle(){if(v.paused){if(typeof closeAd==="function"&&$("adOverlay").classList.contains("show"))return;v.play().catch(function(){})}else v.pause();show()}
  function msg(t){var m=g("ampMsg");m.textContent=t;m.classList.add("on");setTimeout(function(){m.classList.remove("on")},1500)}
  function skip(n){if(!isFinite(v.duration))return;v.currentTime=Math.max(0,Math.min(v.duration-0.5,v.currentTime+n));var f=g(n<0?"ampFL":"ampFR");f.classList.remove("on");void f.offsetWidth;f.classList.add("on");show()}
  function upd(){var d=v.duration||0,c=v.currentTime||0;if(!dragging){var pc=d?c/d*100:0;g("ampProg").style.width=pc+"%";g("ampKnob").style.left=pc+"%"}g("ampTime").textContent=ampFmt(c)+" / "+ampFmt(d);try{if(v.buffered.length&&d)g("ampBuf").style.width=(v.buffered.end(v.buffered.length-1)/d*100)+"%"}catch(e){}
    if(id&&d>60&&Date.now()-saveT>4000){saveT=Date.now();try{if(c>10&&c<d-15)localStorage.setItem(posKey,String(Math.floor(c)));else if(c>=d-15)localStorage.removeItem(posKey)}catch(e){}}}
  v.addEventListener("play",function(){setIcons();show()});v.addEventListener("pause",function(){setIcons();wrap.classList.remove("amp-idle")});
  v.addEventListener("timeupdate",upd);v.addEventListener("progress",upd);v.addEventListener("durationchange",upd);v.addEventListener("volumechange",setIcons);
  v.addEventListener("ended",function(){try{localStorage.removeItem(posKey)}catch(e){}setIcons()});
  var resumed=false;v.addEventListener("loadedmetadata",function(){if(resumed)return;resumed=true;try{var s=parseInt(localStorage.getItem(posKey)||"0");if(s>10&&v.duration&&s<v.duration-15){v.currentTime=s;msg("Resumed from "+ampFmt(s))}}catch(e){}upd()});
  // tap / double tap
  var tap=g("ampTap");
  tap.addEventListener("click",function(e){if(tap._mv&&Date.now()-tap._mv<500){tap._mv=0;return}var now=Date.now(),r=tap.getBoundingClientRect(),x=e.clientX-r.left;
    if(now-lastTap<300){if(tapT){clearTimeout(tapT);tapT=null}if(x<r.width*0.4)skip(-10);else if(x>r.width*0.6)skip(10);else ampFull();lastTap=0;return}
    lastTap=now;tapT=setTimeout(function(){tapT=null;var touch=window.matchMedia&&matchMedia("(hover:none)").matches;if(touch&&wrap.classList.contains("amp-idle")&&!v.paused){show()}else toggle()},300)});
  g("ampBig").onclick=function(e){e.stopPropagation();toggle()};
  g("ampPlay").onclick=toggle;g("ampBack").onclick=function(){skip(-10)};g("ampFwd").onclick=function(){skip(10)};
  g("ampMute").onclick=function(){v.muted=!v.muted;if(!v.muted&&v.volume===0)v.volume=1;show()};
  var speeds=[1,1.25,1.5,2,0.75],si=0;g("ampSpeed").onclick=function(){si=(si+1)%speeds.length;v.playbackRate=speeds[si];this.textContent=speeds[si]+"x";msg("Speed "+speeds[si]+"x");show()};
  g("ampDl").onclick=function(){ampDownload(this);show()};
  g("ampFs").onclick=function(){ampFull()};
  // seek bar
  var sk=g("ampSeek");
  function pos(e){var r=sk.getBoundingClientRect(),cx=(e.touches&&e.touches[0]?e.touches[0].clientX:e.clientX);return Math.max(0,Math.min(1,(cx-r.left)/r.width))}
  function prev(p){g("ampProg").style.width=p*100+"%";g("ampKnob").style.left=p*100+"%";var t=g("ampTip");t.textContent=ampFmt(p*(v.duration||0));t.style.left=p*100+"%"}
  function start(e){if(!isFinite(v.duration))return;dragging=true;sk.classList.add("drag");prev(pos(e));show();e.preventDefault()}
  function move(e){if(!dragging)return;prev(pos(e));e.preventDefault()}
  function end(e){if(!dragging)return;dragging=false;sk.classList.remove("drag");var p=parseFloat(g("ampProg").style.width)/100;if(isFinite(v.duration))v.currentTime=p*v.duration;show()}
  sk.addEventListener("mousedown",start);sk.addEventListener("touchstart",start,{passive:false});
  document.addEventListener("mousemove",move);document.addEventListener("touchmove",move,{passive:false});
  document.addEventListener("mouseup",end);document.addEventListener("touchend",end);
  sk.addEventListener("mousemove",function(e){if(dragging)return;var p=pos(e),t=g("ampTip");t.textContent=ampFmt(p*(v.duration||0));t.style.left=p*100+"%"});
  wrap.addEventListener("mousemove",show);
  if(!window.__ampKeys){window.__ampKeys=1;document.addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT"||!videoEl)return;var vv=videoEl;
    if(e.key===" "||e.key==="k"){e.preventDefault();if(vv.paused)vv.play().catch(function(){});else vv.pause()}
    else if(e.key==="ArrowRight"){e.preventDefault();var b=document.getElementById("ampFwd");if(b)b.click()}
    else if(e.key==="ArrowLeft"){e.preventDefault();var c=document.getElementById("ampBack");if(c)c.click()}
    else if(e.key==="f"){ampFull()}else if(e.key==="m"){vv.muted=!vv.muted}})}
  // ---- quality button in bar ----
  (function(){var qs=$("qualitySelect");if(!qs||!(movieData&&movieData.hlsUrl))return;var sp=g("ampSpeed");var qb=document.createElement("button");qb.className="amp-btn amp-q";qb.id="ampQ";sp.parentNode.insertBefore(qb,sp);
    var menu=document.createElement("div");menu.className="amp-menu";menu.innerHTML='<button data-q="hls">Ultra HD</button><button data-q="hd">HD</button>';ui.appendChild(menu);
    function lab(){qb.textContent=qs.value==="hls"?"UHD":"HD";[].forEach.call(menu.querySelectorAll("button"),function(b){b.classList.toggle("on",b.getAttribute("data-q")===qs.value)})}
    qb.onclick=function(e){e.stopPropagation();menu.classList.toggle("open");show()};
    menu.onclick=function(e){var q=e.target&&e.target.getAttribute&&e.target.getAttribute("data-q");if(!q)return;menu.classList.remove("open");if(q!==qs.value){qs.value=q;switchQuality(q);msg(q==="hls"?"Ultra HD":"HD")}lab()};
    document.addEventListener("click",function(e){if(!menu.contains(e.target)&&e.target!==qb)menu.classList.remove("open")});lab()})();
  // ---- gestures: swipe brightness/volume/seek, pinch zoom ----
  var holdT=null,holdRate=1,br=1,zoom=1,gs=null,moved=false,ind=document.createElement("div");ind.className="amp-ind";ui.appendChild(ind);
  function indShow(t){ind.textContent=t;ind.classList.add("on");if(ind._t)clearTimeout(ind._t);ind._t=setTimeout(function(){ind.classList.remove("on")},700)}
  function applyFx(){v.style.filter=br===1?"":"brightness("+br.toFixed(2)+")";v.style.transform=zoom===1?"":"scale("+zoom.toFixed(2)+")"}
  function dist(t){var dx=t[0].clientX-t[1].clientX,dy=t[0].clientY-t[1].clientY;return Math.sqrt(dx*dx+dy*dy)}
  tap.addEventListener("contextmenu",function(e){e.preventDefault()});tap.addEventListener("touchstart",function(e){moved=false;var r=tap.getBoundingClientRect();
    if(e.touches.length===2){if(holdT){clearTimeout(holdT);holdT=null}gs={mode:"pinch",d0:dist(e.touches),z0:zoom};return}
    if(holdT)clearTimeout(holdT);holdT=setTimeout(function(){if(gs&&!gs.mode&&!v.paused){gs.mode="hold";holdRate=v.playbackRate;v.playbackRate=2;ind.textContent="2x ▶▶";ind.classList.add("on");moved=true}},500);var t=e.touches[0];gs={x:t.clientX,y:t.clientY,left:(t.clientX-r.left)<r.width/2,h:r.height,w:r.width,mode:null,br0:br,vol0:v.muted?0:v.volume,ct0:v.currentTime||0}},{passive:true});
  tap.addEventListener("touchmove",function(e){if(!gs)return;
    if(gs.mode==="pinch"){if(e.touches.length<2)return;zoom=Math.max(1,Math.min(3,gs.z0*dist(e.touches)/gs.d0));applyFx();indShow("Zoom "+zoom.toFixed(1)+"x");moved=true;e.preventDefault();return}
    if(gs.mode==="hold"){e.preventDefault();return}var t=e.touches[0],dx=t.clientX-gs.x,dy=t.clientY-gs.y;if(holdT&&(Math.abs(dx)>12||Math.abs(dy)>12)){clearTimeout(holdT);holdT=null}
    if(!gs.mode){if(Math.abs(dx)<12&&Math.abs(dy)<12)return;gs.mode=Math.abs(dy)>Math.abs(dx)?(gs.left?"br":"vol"):"seek";if(gs.mode!=="seek"&&!(document.fullscreenElement||document.webkitFullscreenElement)){gs=null;return}}
    moved=true;e.preventDefault();show();
    if(gs.mode==="br"){br=Math.max(0.3,Math.min(1.8,gs.br0-dy/gs.h*1.5));applyFx();indShow("☀ "+Math.round(br*100)+"%")}
    else if(gs.mode==="vol"){var nv=Math.max(0,Math.min(1,gs.vol0-dy/gs.h*1.5));v.volume=nv;v.muted=nv===0;indShow((nv===0?"🔇 ":"🔊 ")+Math.round(nv*100)+"%")}
    else if(gs.mode==="seek"&&isFinite(v.duration)){var nt=Math.max(0,Math.min(v.duration-0.5,gs.ct0+dx/gs.w*90));gs.nt=nt;var df=Math.round(nt-gs.ct0);indShow((df>=0?"+":"")+df+"s  "+ampFmt(nt))}},{passive:false});
  function holdEnd(){if(holdT){clearTimeout(holdT);holdT=null}if(gs&&gs.mode==="hold"){v.playbackRate=holdRate;ind.classList.remove("on");tap._mv=Date.now();moved=false;gs=null;return true}return false}
  tap.addEventListener("touchcancel",function(){holdEnd();if(gs&&gs.mode==="seek"&&gs.nt!==undefined)v.currentTime=gs.nt;gs=null;moved=false});
  document.addEventListener("touchend",function(e){if(e.touches.length===0)holdEnd()},{passive:true});
  v.addEventListener("pause",function(){if(v.playbackRate===2&&holdRate!==2&&ind.textContent.indexOf("2x")===0){v.playbackRate=holdRate;ind.classList.remove("on")}});
  tap.addEventListener("touchend",function(e){if(holdEnd())return;if(!gs)return;if(moved){tap._mv=Date.now();moved=false}if(gs.mode==="seek"&&gs.nt!==undefined)v.currentTime=gs.nt;if(e.touches.length===0)gs=null},{passive:true});
  (function(){var mt=null,on=false,pr=1;tap.addEventListener("mousedown",function(){if(v.paused)return;mt=setTimeout(function(){on=true;pr=v.playbackRate;v.playbackRate=2;ind.textContent="2x ▶▶";ind.classList.add("on")},500)});function up(){if(mt){clearTimeout(mt);mt=null}if(on){on=false;v.playbackRate=pr;ind.classList.remove("on");tap._mv=Date.now()}}tap.addEventListener("mouseup",up);tap.addEventListener("mouseleave",up)})();
  ui.addEventListener("dblclick",function(){if(zoom!==1){zoom=1;applyFx();indShow("Zoom 1x")}});
  setIcons();upd();
}
function ampFull(){var w=$("playerWrap");var fe=document.fullscreenElement||document.webkitFullscreenElement;
  if(fe){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
  var rq=w.requestFullscreen||w.webkitRequestFullscreen;
  if(rq){var pr=rq.call(w);var lock=function(){try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock("landscape").catch(function(){})}catch(e){}};if(pr&&pr.then)pr.then(lock).catch(function(){});else lock()}
  else if(videoEl&&videoEl.webkitEnterFullscreen){videoEl.webkitEnterFullscreen()}}
var DL_AD_URL="https://apiguinee.org/4/e4b611bebf0bd668293e50437c6f331f";
function ampDownload(btn,q){
  if(!movieData)return;
  if(DL_AD_URL){try{window.open(DL_AD_URL,"_blank")}catch(e){}}
  if(btn&&btn.classList&&btn.classList.contains("dl-btn")){var ot=btn.textContent;btn.textContent="Starting...";setTimeout(function(){btn.textContent=ot},3000)}
  var mm=document.getElementById("ampMsg");if(mm){mm.textContent="Download starting...";mm.classList.add("on");setTimeout(function(){mm.classList.remove("on")},2500)}
  var a=document.createElement("a");a.href=API_BASE+"/api/download?id="+encodeURIComponent(movieData.id)+(q==="uhd"?"&q=uhd":"");a.setAttribute("download","");a.rel="nofollow";a.style.display="none";document.body.appendChild(a);
  setTimeout(function(){a.click();setTimeout(function(){a.remove()},1000)},DL_AD_URL?400:0);
}

function switchQuality(q){
  if(!videoEl||!movieData)return;
  if(q==="hls"&&!movieData.hlsUrl){$("qualitySelect").value="hd";return}
  var v=videoEl,at=v.currentTime||0,wasPlaying=!v.paused;
  activeQuality=q;
  if(activeHls){try{activeHls.destroy()}catch(e){}activeHls=null}
  v.pause();v.removeAttribute("src");v.load();
  if(q==="hd"){v.src=API_BASE+"/api/stream?id="+encodeURIComponent(movieData.id)+"&quality=hd&t="+Date.now();v.load()}
  else if(v.canPlayType("application/vnd.apple.mpegurl")){v.src=hlsSrc();v.load()}
  else if(window.Hls&&Hls.isSupported()){activeHls=new Hls({enableWorker:true});watchHlsErrors(activeHls);activeHls.loadSource(hlsSrc());activeHls.attachMedia(v)}
  else{alert("এই ব্রাউজারে HLS support নেই");$("qualitySelect").value="hd";activeQuality="hd";v.src=API_BASE+"/api/stream?id="+encodeURIComponent(movieData.id)+"&quality=hd";v.load();return}
  var restored=false;
  function restore(){if(restored)return;restored=true;try{v.currentTime=at}catch(e){}if(wasPlaying)v.play().catch(function(){})}
  v.addEventListener("loadedmetadata",restore,{once:true});
  if(q==="hls"&&activeHls)activeHls.on(Hls.Events.MANIFEST_PARSED,restore);
}

function showVideoError(){
  $("videoError").classList.add("show");
  $("loadingBox").style.display="none";
  $("adOverlay").classList.remove("show");
  var ifr=$("adOverlay").querySelector("iframe");
  if(ifr)ifr.remove();
}

// ===== Search suggestions from video titles (10 at a time) =====
var SUG_TITLES=null,SUG_CANDS=null,SUG_LOADING=null;
function sugDecode(s){var d=document.createElement("textarea");d.innerHTML=String(s||"");return d.value}
function sugNorm(s){return String(s||"").toLowerCase().replace(/[\\s]+/g," ").trim()}
function sugBuild(titles){
  var seen={},out=[];
  titles.forEach(function(t){
    var words=sugDecode(t).replace(/[\\s]+/g," ").trim().split(" ").filter(Boolean);
    for(var i=0;i<words.length;i++){
      var text=words.slice(i).join(" ");var low=text.toLowerCase();
      if(seen[low])continue;seen[low]=1;
      out.push({text:text,low:low,wc:words.length-i,start:i===0?0:1,full:words.join(" ")});
    }
  });
  return out;
}
function sugLoad(){
  if(SUG_CANDS)return Promise.resolve(SUG_CANDS);
  if(SUG_LOADING)return SUG_LOADING;
  SUG_LOADING=(async function(){
    var titles=[];
    try{var c=sessionStorage.getItem("sug_titles_v1");if(c)titles=JSON.parse(c)}catch(e){}
    if(!titles.length){
      try{var r=await fetch(API_BASE+"/api/titles");if(r.ok){var d=await r.json();titles=d.titles||[]}}catch(e){}
      if(!titles.length){
        try{var pg=1;while(pg<60){var r2=await fetch(API_BASE+"/api/movies?page="+pg+"&noshuffle=1");var d2=await r2.json();(d2.items||[]).forEach(function(m){if(m.title)titles.push(m.title)});if(!d2.totalPages||pg>=d2.totalPages)break;pg++}}catch(e){}
      }
      try{sessionStorage.setItem("sug_titles_v1",JSON.stringify(titles))}catch(e){}
    }
    SUG_CANDS=sugBuild(titles);return SUG_CANDS;
  })();
  return SUG_LOADING;
}
function sugFind(q){
  var qn=sugNorm(q);if(!qn||!SUG_CANDS)return [];
  var k=qn.split(" ").length;
  var hits=SUG_CANDS.filter(function(c){return c.low.indexOf(qn)===0});
  function group(n){var cnt={},txt={};hits.forEach(function(c){var w=c.text.split(" ");if(w.length<n)return;var t=w.slice(0,n).join(" "),l=t.toLowerCase();cnt[l]=(cnt[l]||0)+1;if(!txt[l])txt[l]=t});return Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]||a.length-b.length}).map(function(l){return txt[l]})}
  var out=[],seen={};
  function add(t){var l=t.toLowerCase();if(seen[l]||out.length>=10)return;seen[l]=1;out.push({text:t})}
  // 1) one full word (prefer words with 4+ letters), e.g. "d" -> "dever"
  var ones=group(k);
  function lastLen(t){var w=t.split(" ");return w[w.length-1].length}
  var best=ones.filter(function(t){return lastLen(t)>=4})[0]||ones[0];
  if(best)add(best);
  // 2) that word + the next word, then other 2-word matches, e.g. "dever movie"
  var twos=group(k+1),bl=best?best.toLowerCase()+" ":"";
  twos.filter(function(t){return t.toLowerCase().indexOf(bl)===0}).forEach(add);
  twos.forEach(add);
  // 3) full titles
  var fulls=hits.slice().sort(function(a,b){return (a.start-b.start)||(a.full.length-b.full.length)});
  fulls.forEach(function(c){add(c.full)});
  ones.forEach(add);
  return out;
}
function initSuggest(inputId,onPick){
  var inp=document.getElementById(inputId);if(!inp)return;
  var form=inp.closest("form");if(!form)return;
  form.style.position="relative";form.style.overflow="visible";
  var box=document.createElement("div");
  box.className="sug-box";
  box.style.cssText="position:absolute;top:calc(100% + 6px);left:0;right:0;background:#161616;border:1px solid #393939;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.5);z-index:1000;max-height:380px;overflow-y:auto;display:none;text-align:left";
  form.appendChild(box);
  var items=[],sel=-1;
  function hide(){box.style.display="none";sel=-1}
  function mark(){Array.prototype.forEach.call(box.children,function(el,i){el.style.background=i===sel?"#2a2a2a":"transparent"})}
  function render(){
    var q=inp.value;items=sugFind(q);sel=-1;
    if(!items.length||form.classList.contains("search-hidden")){hide();return}
    var ql=sugNorm(q).length;box.innerHTML="";
    items.forEach(function(it,i){
      var d=document.createElement("div");
      d.style.cssText="padding:10px 14px;cursor:pointer;color:#ddd;font-size:14px;border-bottom:1px solid #222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
      d.innerHTML='<b style="color:#fff">'+esc(it.text.slice(0,ql))+'</b>'+esc(it.text.slice(ql));
      d.addEventListener("mousedown",function(e){e.preventDefault();pick(i)});
      box.appendChild(d);
    });
    box.style.display="block";
  }
  function pick(i){var it=items[i];if(!it)return;inp.value=it.text;hide();onPick(it.text)}
  inp.addEventListener("input",function(){sugLoad().then(render)});
  inp.addEventListener("focus",function(){sugLoad().then(function(){if(inp.value.trim())render()})});
  inp.addEventListener("blur",function(){setTimeout(hide,150)});
  inp.addEventListener("keydown",function(e){
    if(box.style.display==="none")return;
    if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(items.length-1,sel+1);mark()}
    else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(-1,sel-1);mark()}
    else if(e.key==="Enter"&&sel>=0){e.preventDefault();pick(sel)}
    else if(e.key==="Escape"){hide()}
  });
}

// Stream source: normally cc.rexo.top stream; if that fails (retry), try the video CDN link directly
function hlsSrc(){var u=movieData&&movieData.hlsUrl;return (u&&cdnBlocked())?API_BASE+"/api/img?u="+encodeURIComponent(u):u}
function cdnBlocked(){if(window.__pxOn)return true;try{var x=JSON.parse(localStorage.getItem("px_mode")||"null");return !!(x&&x.on)}catch(e){return false}}
function streamSrc(){var direct=movieData&&(movieData.contentUrl||movieData.videoUrl);if(retryCount%2===1&&direct&&!cdnBlocked())return direct;return API_BASE+"/api/stream?id="+encodeURIComponent(movieData.id)+"&quality=hd&t="+Date.now()}
// ===== Auto-recover playback after network drops (no manual reload needed) =====
var RECOVER_BUSY=false,STALL_TIMER=null,LAST_T=-1,HLS_NET_FAILS=0;
function recoverPlayback(){
  var v=videoEl;if(!v||!movieData||RECOVER_BUSY)return;
  if(navigator.onLine===false)return;
  RECOVER_BUSY=true;setTimeout(function(){RECOVER_BUSY=false},8000);
  var at=v.currentTime||0;
  if(activeHls){try{activeHls.stopLoad();activeHls.startLoad(at)}catch(e){}try{activeHls.recoverMediaError()}catch(e){}v.play().catch(function(){});return}
  var src=(activeQuality==="hls"&&movieData.hlsUrl)?hlsSrc():(API_BASE+"/api/stream?id="+encodeURIComponent(movieData.id)+"&quality=hd&t="+Date.now());
  v.src=src;v.load();
  v.addEventListener("loadedmetadata",function(){try{v.currentTime=at}catch(e){}v.play().catch(function(){});RECOVER_BUSY=false},{once:true});
}
function armStall(){if(STALL_TIMER)return;STALL_TIMER=setTimeout(function(){STALL_TIMER=null;var v=videoEl;if(v&&videoReady&&v.readyState<3)recoverPlayback()},5000)}
function clearStall(){if(STALL_TIMER){clearTimeout(STALL_TIMER);STALL_TIMER=null}}
function attachRecovery(v){
  v.addEventListener("waiting",armStall);
  v.addEventListener("stalled",armStall);
  v.addEventListener("seeking",armStall);
  v.addEventListener("playing",clearStall);
  v.addEventListener("canplay",clearStall);
  v.addEventListener("timeupdate",function(){if(v.currentTime!==LAST_T){LAST_T=v.currentTime;if(v.readyState>=3)clearStall()}});
  v.addEventListener("error",function(){if(videoReady)setTimeout(recoverPlayback,1200)});
}
function watchHlsErrors(h){
  HLS_NET_FAILS=0;
  h.on(Hls.Events.ERROR,function(ev,data){
    if(!data||!data.fatal)return;
    if(data.type===Hls.ErrorTypes.NETWORK_ERROR){
      HLS_NET_FAILS++;
      if(HLS_NET_FAILS>2&&movieData){if(!cdnBlocked()){try{localStorage.setItem("px_mode",JSON.stringify({on:1,t:Date.now()}))}catch(e){}switchQuality("hls");return}switchQuality("hd");$("qualitySelect").value="hd";return}
      setTimeout(function(){try{h.startLoad()}catch(e){}},1500);
    }else if(data.type===Hls.ErrorTypes.MEDIA_ERROR){try{h.recoverMediaError()}catch(e){}}
  });
  h.on(Hls.Events.FRAG_LOADED,function(){HLS_NET_FAILS=0});
}
window.addEventListener("online",function(){setTimeout(function(){var v=videoEl;if(v&&videoReady&&(v.readyState<3||v.error))recoverPlayback()},800)});

// ===== Home tabs (saved in database from admin) + back-to-top button =====
(function(){var st=document.createElement("style");st.textContent=".htabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.htabs::-webkit-scrollbar{display:none}.htabs:empty{display:none}.htabs a{flex:0 0 auto;padding:8px 15px;border-radius:20px;background:#1c1c1c;border:1px solid #333;color:#ddd;text-decoration:none;font-size:14px;white-space:nowrap}.htabs a:hover{border-color:#ff315f}.htabs a.active{background:#ff0040;border-color:#ff0040;color:#fff;font-weight:600}";document.head.appendChild(st)})();
async function loadHomeTabs(boxId,current,isHome){
  var box=$(boxId);if(!box)return;
  try{
    var r=await fetch(API_BASE+"/api/tabs");var d=await r.json();
    var tabs=(d.tabs||[]).filter(function(t){return t&&t.label&&t.search});
    if(!tabs.length)return;
    var cur=String(current||"").trim().toLowerCase();
    var html='<a href="/"'+(isHome&&!cur?' class="active"':'')+'>All</a>';
    tabs.forEach(function(t){var on=cur&&cur===String(t.search).trim().toLowerCase();html+='<a href="/?search='+encodeURIComponent(t.search)+'"'+(on?' class="active"':'')+'>'+esc(t.label)+'</a>'});
    box.innerHTML=html;
    var a=box.querySelector("a.active");if(a)box.scrollLeft=Math.max(0,a.offsetLeft-box.clientWidth/2+a.offsetWidth/2);
  }catch(e){}
}
(function(){
  var b=document.createElement("button");b.type="button";b.id="toTopBtn";b.setAttribute("aria-label","Back to top");b.textContent="↑";
  b.style.cssText="position:fixed;right:16px;bottom:22px;width:46px;height:46px;border-radius:50%;border:0;background:#ff0040;color:#fff;font-size:22px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer;z-index:9998;opacity:0;pointer-events:none;transition:opacity .25s";
  b.onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};
  document.body.appendChild(b);
  window.addEventListener("scroll",function(){var on=(window.scrollY||0)>500;b.style.opacity=on?"1":"0";b.style.pointerEvents=on?"auto":"none"},{passive:true});
})();
loadHomeTabs("watchTabs","",false);
initSuggest("watchSearchInput",function(){searchVideos()});
loadData();
loadBottomAdFrame();
</script><!--PARTNERS--></body></html>`;
  return new Response(page, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60", "X-Robots-Tag": "index, follow" } });
}

// XML sitemaps. Cloudflare allows ~50 subrequests per request, so videos are split:
// /sitemap.xml = index, /sitemap-pages.xml = home + tags, /sitemap-N.xml = SM_PAGES API pages each.
const SM_PAGES = 40;
const SM_HEAD = { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" };
async function sitemapIndex() {
  let totalPages = 1;
  try {
    const r = await fetch(API_BASE + "/api/movies?page=1&noshuffle=1");
    if (!r.ok) throw new Error("Backend returned " + r.status);
    totalPages = Math.max(1, Number((await r.json()).totalPages || 1));
  } catch (e) {
    return new Response("Sitemap backend unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const now = new Date().toISOString();
  const parts = ['<sitemap><loc>https://adultmovie.top/sitemap-pages.xml</loc></sitemap>'];
  const chunks = Math.ceil(totalPages / SM_PAGES);
  for (let i = 1; i <= chunks; i++) parts.push('<sitemap><loc>https://adultmovie.top/sitemap-' + i + '.xml</loc></sitemap>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + parts.join("") + '</sitemapindex>', { headers: SM_HEAD });
}
async function sitemapPages() {
  const urls = ['<url><loc>https://adultmovie.top/</loc><changefreq>daily</changefreq></url>'];
  const tabs = await getTabs();
  for (const t of tabs) urls.push("<url><loc>https://adultmovie.top/tag/" + tagSlug(t.label) + "</loc><changefreq>daily</changefreq></url>");
  for (const x of ["partners", "dmca", "2257", "privacy", "terms"]) urls.push("<url><loc>https://adultmovie.top/" + x + "</loc></url>");
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join("") + '</urlset>', { headers: SM_HEAD });
}
async function sitemap(env, chunk) {
  const list = [];
  const from = (chunk - 1) * SM_PAGES + 1, to = chunk * SM_PAGES;
  try {
    if (chunk < 1) throw new Error("bad chunk");
    const first = await fetch(API_BASE + "/api/movies?page=" + from + "&noshuffle=1");
    if (!first.ok) throw new Error("Backend returned " + first.status);
    const firstData = await first.json();
    const totalPages = Math.max(1, Number(firstData.totalPages || 1));
    if (from > totalPages) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    list.push(...(cleanData(firstData).items || []));
    for (let page = from + 1; page <= Math.min(to, totalPages); page++) {
      try {
        const response = await fetch(API_BASE + "/api/movies?page=" + page + "&noshuffle=1");
        if (!response.ok) continue;
        const data = await response.json();
        list.push(...(cleanData(data).items || []));
      } catch (e) {}
    }
  } catch (error) {
    return new Response("Sitemap backend unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const escXml = v => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const urls = [];
  const dec = v => String(v || "").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(0x10FFFF, Number(n)))).replace(/[\r\n\t]+/g, " ").trim();
  for (const m of list) {
    if (!m || !m.id) continue;
    const loc = "https://adultmovie.top/watch?id=" + encodeURIComponent(m.id);
    const lastmod = m.createdAt && Number.isFinite(Number(m.createdAt)) ? new Date(Number(m.createdAt)).toISOString() : "";
    let vid = "";
    if (/^https:\/\//i.test(m.thumbnail || "")) {
      const t = dec(m.title).slice(0, 100) || "Video";
      vid = "<video:video><video:thumbnail_loc>" + escXml(selfThumb(m.thumbnail)) + "</video:thumbnail_loc><video:title>" + escXml(t) + "</video:title><video:description>" + escXml("Watch " + t + " free in HD on AdultMovie.") + "</video:description><video:player_loc>" + escXml("https://adultmovie.top/embed?id=" + encodeURIComponent(m.id)) + "</video:player_loc>" + (lastmod ? "<video:publication_date>" + lastmod + "</video:publication_date>" : "") + (Number(m.views) > 0 ? "<video:view_count>" + Number(m.views) + "</video:view_count>" : "") + "<video:family_friendly>no</video:family_friendly></video:video>";
    }
    urls.push("<url><loc>" + escXml(loc) + "</loc>" + (lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "") + vid + "</url>");
  }
  return new Response('<?xml version="1.0" encoding="UTF-8"?>' + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">' + urls.join("") + '</urlset>', {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" }
  });
}

// ═══════════════════════════════════════════════════════════
// 🔐 Admin Page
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
  P.push('.msg{padding:10px;border-radius:6px;margin-top:12px;display:none;line-height:1.6}');
  P.push('.msg.show{display:block}.msg.ok{background:#164d2c;color:#b6ffb6}.msg.err{background:#4d1616;color:#ffb6b6}');
  P.push('.hidden{display:none}#login{max-width:400px;margin:100px auto}');
  P.push('.hint{font-size:12px;color:#888;margin-top:4px;line-height:1.6}');
  P.push('.tabs{display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap}');
  P.push('.tabs button{padding:10px 20px;background:#1c1c1c;color:#eee;border:1px solid #333;border-radius:6px;cursor:pointer;font-size:14px;font-weight:600}');
  P.push('.tabs button.active{background:#ff0040;border-color:#ff0040}');
  P.push('.paste-box{background:#1a2a3a;border:1px dashed #00c853;padding:15px;border-radius:8px;margin-bottom:20px}');
  P.push('.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}');
  P.push('.bm-display{background:#2a1a4a;border:2px dashed #9c27b0;padding:20px;border-radius:8px;margin:16px 0;text-align:center}');
  P.push('.bm-btn{display:inline-block;background:#9c27b0;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:16px;cursor:grab;user-select:none}');
  P.push('.step{background:#111;padding:12px;border-radius:6px;margin:8px 0;border-left:3px solid #9c27b0;font-size:14px;line-height:1.6}');
  P.push('.step b{color:#9c27b0}');
  P.push('.toast{position:fixed;top:20px;right:20px;background:#00c853;color:#fff;padding:15px 20px;border-radius:8px;z-index:9999;font-weight:bold;box-shadow:0 4px 20px rgba(0,0,0,.5);display:none}');
  P.push('.toast.err{background:#c00}.toast.show{display:block}');
  P.push('.preview-box{background:#1a2a1a;border:1px dashed #00c853;padding:12px;border-radius:8px;margin-top:12px}');
  P.push('.preview-box h4{color:#00c853;font-size:13px;margin-bottom:6px}');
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
  P.push('<button id="t4" data-tab="bm">📌 Bookmarklet</button>');
  P.push('<button id="t5" data-tab="hm">🏠 Home On/Off</button>');
  P.push('<button id="t6" data-tab="ht">🏷️ Home Tabs</button>');
  P.push('</div>');
  P.push('<div id="tm">');
  P.push('<div class="card paste-box"><h2 style="color:#00c853;margin-bottom:10px">📋 Paste View Source</h2><p class="hint" style="margin-bottom:10px;color:#aaddff">Video page → Ctrl+U → Ctrl+A → Ctrl+C → paste here</p><textarea id="viewSource" placeholder="Paste View Source here..." style="min-height:150px"></textarea><button class="primary" style="background:#00c853;margin-top:10px" id="parseSourceBtn">🔍 Extract & Fill</button><div id="psm" class="msg" style="margin-top:10px"></div></div>');
  P.push('<div class="card paste-box" style="border-color:#ff9800;background:#2a1f10"><h2 style="color:#ff9800;margin-bottom:10px">⚡ Bulk Auto Import (Watch Page URLs)</h2><p class="hint" style="margin-bottom:10px;color:#ffd699">এক লাইনে একটা করে Watch page URL দাও। বাটনে চাপলে প্রতিটা URL-এর View Source নিজে নিয়ে Title, Embed, HD, HLS, Thumbnail, Preview বের করে অটো Add করবে। আগে থেকে থাকা ভিডিও Skip হবে।</p><textarea id="bulkUrls" placeholder="https://example.com/video1/...&#10;https://example.com/video2/..." style="min-height:130px"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="primary" style="background:#ff9800;margin-top:10px" id="bulkImportBtn" type="button">🚀 Auto Extract & Add All</button><button class="primary hidden" style="background:#555;margin-top:10px" id="bulkStopBtn" type="button">⏹ Stop</button></div><div id="bulkLog" class="hint" style="margin-top:10px;max-height:260px;overflow:auto;background:#111;border-radius:6px;padding:0"></div></div>');
  P.push('<div class="card"><h2 id="ft">Add / Edit Movie</h2><input type="hidden" id="eid"><input type="hidden" id="videoIdField">');
  P.push('<label>Title</label><input type="text" id="title">');
  P.push('<label>Embed URL</label><input type="text" id="embedUrl">');
  P.push('<label>Watch Page URL (optional — Embed দিয়ে scrape না হলে এটা দিয়ে হবে)</label><input type="text" id="watchUrl" placeholder="https://www.sample.com/video-xxxx/title">');
  P.push('<label>HD Video URL</label><input type="text" id="contentUrl">');
  P.push('<label>HLS.m3u8 URL (Ultra HD)</label><input type="text" id="hlsUrl" placeholder="Auto collect during Scrape">');
  P.push('<label>Thumbnail URL</label><input type="text" id="thumb" oninput="autoFillPreview()">');
  P.push('<label>Preview Video URL (৫ সেকেন্ড প্রিভিউ)</label><input type="text" id="previewUrl" placeholder="খালি রাখলে থাম্বনেইল থেকে অটো হবে">');
  P.push('<div class="preview-box"><h4>💡 Preview Auto-Detect</h4><p class="hint" style="color:#aaddff;margin:0">থাম্বনেইল লিংক <code>xn_1_t.jpg</code> হলে → <code>preview.mp4</code> অটো সেট হবে। হাতে override করতে উপরের ফিল্ডে লিখুন।</p></div>');
  P.push('<label>Video URL / Embed</label><textarea id="vurl"></textarea>');
  P.push('<button class="primary" id="sb">Add Movie</button><button class="primary hidden" style="background:#333" id="cb" type="button">Cancel</button><div id="am" class="msg"></div></div>');
  P.push('<div class="card"><h2>All Movies</h2><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="primary" type="button" id="backupMoviesBtn" style="background:#087f5b">⬇️ Backup All Videos</button><button class="primary" type="button" id="restoreMoviesBtn" style="background:#8e44ad">⬆️ Restore Backup</button><input type="file" id="restoreMoviesFile" accept=".json,application/json" style="display:none"><button class="primary" type="button" id="backupSettingsBtn" style="background:#0b7285">⬇️ Backup Site Settings</button><button class="primary" type="button" id="restoreSettingsBtn" style="background:#5f3dc4">⬆️ Restore Site Settings</button><input type="file" id="restoreSettingsFile" accept=".json,application/json" style="display:none"></div><p style="color:#999;font-size:12px;margin-bottom:12px">Backup/Restore শুধু MySQL database-এর ভিডিওর তথ্য নিয়ে কাজ করবে; Ads ও অন্যান্য Settings অপরিবর্তিত থাকবে।</p><div id="list"></div></div>');
  P.push('</div>');
  P.push('<div id="tht" class="hidden"><div class="card"><h2>🏷️ Home Tabs</h2><p class="hint" style="color:#aaddff;margin-bottom:14px">Home ও Watch page এ search tab দেখাবে। Label = যা দেখাবে, Search = যে শব্দ দিয়ে খুঁজবে। Database এ save থাকে।</p><div id="tabRows"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="primary" type="button" id="tabAddBtn" style="background:#444">➕ Add Tab</button><button class="primary" type="button" id="tabsSaveBtn">💾 Save Tabs</button></div><div id="tabsMsg" class="msg"></div></div></div>');
  P.push('<div id="tad" class="hidden">');
  P.push('<div class="card"><h2>📢 Ad Slots</h2>');
  P.push('<label>Top Ad</label><textarea id="adTopCode" placeholder="Top ad script / HTML"></textarea>');
  P.push('<label>Middle Ad</label><textarea id="adMiddleCode" placeholder="Middle ad script / HTML"></textarea>');
  P.push('<label>Footer Ad</label><textarea id="adFooterCode" placeholder="Footer ad script / HTML"></textarea>');
  P.push('<label>Sponsor Ad</label><textarea id="adSponsorCode" placeholder="Sponsor ad script / HTML"></textarea>');
  P.push('<button class="primary" id="adsSaveBtn">Save Ads</button><div id="adm" class="msg"></div></div>');
  P.push('<div class="card"><h2>🖼️ Ad Frame URL</h2><p class="hint" style="color:#aaddff">Home page এ video card সাইজ sponsored card হিসেবে, Watch page এ নিচে 1600px iframe হিসেবে দেখাবে। Admin panel এ লোড হবে না।</p><label>Iframe URL</label><input type="text" id="adFrameUrl" placeholder="https://my-redirector.plmasumbd.workers.dev/"><button class="primary" id="adFrameSaveBtn">Save</button><div id="afm" class="msg"></div></div>');
  P.push('</div>');
  P.push('<div id="til" class="hidden"><div class="card">');
  P.push('<h2>⏱️ Interval Link</h2><p class="hint" style="color:#aaddff;margin-bottom:16px">Watch page-এ নির্দিষ্ট সময় পর link open</p>');
  P.push('<label>URL</label><input type="text" id="intervalLinkInput" placeholder="https://example.com">');
  P.push('<div class="row"><div><label>First Delay (sec)</label><input type="number" id="intervalFirstDelayInput" value="15" min="0"></div>');
  P.push('<div><label>Interval (sec)</label><input type="number" id="intervalSecondsInput" value="60" min="5"></div></div>');
  P.push('<button class="primary" id="intervalLinkSaveBtn">Save</button>');
  P.push('<div id="ilm" class="msg"></div>');
  P.push('</div></div>');
  P.push('<div id="thm" class="hidden"><div class="card"><h2>🏠 Home Content Switch</h2><p class="hint" style="color:#aaddff">Home page-এর ভিডিও/কন্টেন্ট লুক করে বড় COMING SOON দেখাবে। Ads থাকবে; Watch page ও ভিডিও লিংক অপরিবর্তিত থাকবে।</p><label style="display:flex;align-items:center;gap:12px;color:#eee"><input type="checkbox" id="homeHiddenToggle" style="width:auto"> Hide Home Content (Coming Soon)</label><button class="primary" id="homeModeSaveBtn">Save</button><div id="hmm" class="msg"></div></div></div>');
  P.push('<div id="tbm" class="hidden"><div class="card">');
  P.push('<h2>📌 Bookmarklet — IP Block Bypass</h2>');
  P.push('<p class="hint" style="color:#aaddff;margin-bottom:16px">Server থেকে embed site block হলে এই bookmarklet browser থেকে URL বের করে।</p>');
  P.push('<div class="step"><b>ধাপ ১:</b> নিচের বাটন <b>drag</b> করে bookmarks bar এ ফেলুন</div>');
  P.push('<div class="bm-display"><a id="bmDrag" href="#" class="bm-btn">🎬 Scrape Video URL</a><div class="hint" style="margin-top:8px">উপরে টেনে bookmarks bar এ ফেলুন</div></div>');
  P.push('<div class="step"><b>ধাপ ২:</b> যেকোনো embed page খুলুন</div>');
  P.push('<div class="step"><b>ধাপ ৩:</b> Bookmarks bar থেকে <b>🎬 Scrape Video URL</b> এ ক্লিক করুন</div>');
  P.push('<div class="step"><b>ধাপ ৪:</b> Video URL popup এ আসবে → Ctrl+C</div>');
  P.push('<div class="step"><b>ধাপ ৫:</b> Admin → Edit → Content URL paste → Update</div>');
  P.push('</div></div>');
  P.push('<button class="primary danger" id="logoutBtn">Logout</button>');
  P.push('</div></div>');

  P.push('<script>');
  P.push('var API_BASE="https://cc.rexo.top";');
  P.push('var token=localStorage.getItem("admin_token")||"";');
  P.push('function $(i){return document.getElementById(i)}');
  P.push('function esc(s){return String(s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}');
  P.push('function fmt(n){n=parseInt(n)||0;if(n>=1e6)return(n/1e6).toFixed(1)+"M";if(n>=1e3)return(n/1e3).toFixed(1)+"K";return n}');
  P.push('function toast(msg,type){var t=$("toast");t.textContent=msg;t.className="toast show"+(type==="err"?" err":"");setTimeout(function(){t.classList.remove("show")},2500)}');
  P.push('function derivePreview(thumb){if(!thumb)return "";var m=thumb.match(/^(.*\\/)[^\\/]+\\.(?:jpg|jpeg|png|webp)$/i);return m?m[1]+"preview.mp4":""}');
  P.push('function autoFillPreview(){var thumb=$("thumb").value.trim();var pv=$("previewUrl");if(!thumb){return}var auto=derivePreview(thumb);if(auto&&!pv.dataset.userEdited){pv.value=auto}}');

  P.push('function setupBookmarklet(){');
  P.push('  var bkm="javascript:(function(){try{var h=document.documentElement.innerHTML;var ps=[/setVideoUrlHigh\\\\s*\\\\(\\\\s*[\\x27\\"]([^\\x27\\"]+)/i,/setVideoUrlLow\\\\s*\\\\(\\\\s*[\\x27\\"]([^\\x27\\"]+)/i,/setVideoUrl\\\\s*\\\\(\\\\s*[\\x27\\"]([^\\x27\\"]+)/i,/\\"contentUrl\\"\\\\s*:\\\\s*\\"([^\\"]+)\\"/i,/(https?:\\\\/\\\\/[^\\"\\\\s<>]+\\\\.mp4[^\\"\\\\s<>]*)/i,/(https?:\\\\/\\\\/[^\\"\\\\s<>]+\\\\.m3u8[^\\"\\\\s<>]*)/i];var u=null;for(var i=0;i<ps.length;i++){var m=h.match(ps[i]);if(m&&m[1]){u=m[1].replace(/\\\\\\\\\\\\//g,\\"/\\").replace(/&amp;/g,\\"&\\").replace(/\\\\\\\\/g,\\"\\");break}}if(u){var w=window.open(\\"\\",\\"_blank\\",\\"width=700,height=250\\");w.document.write(\\"<html><body style=\\\\\\"background:#1c1c1c;color:#fff;font-family:monospace;padding:20px\\\\\\"><h3 style=\\\\\\"color:#00c853\\\\\\">✅ Video URL Found</h3><textarea style=\\\\\\"width:100%;height:120px;background:#000;color:#0f0;border:1px solid #333;padding:10px\\\\\\" onclick=\\\\\\"this.select()\\\\\\">\\"+u+\\"</textarea><p style=\\\\\\"color:#aaa;margin-top:10px\\\\\\">Click box + Ctrl+C</p></body></html>\\");w.document.close()}else{alert(\\"❌ No video URL found\\")}}catch(e){alert(\\"Error: \\"+e.message)}})();";');
  P.push('  var bm=$("bmDrag");if(bm)bm.href=bkm;');
  P.push('}');

  P.push('window.addEventListener("DOMContentLoaded",function(){');
  P.push(' $("loginBtn").onclick=doLogin;');
  P.push(' $("sb").onclick=saveMovie;');
  P.push(' $("cb").onclick=reset;');
  P.push(' $("logoutBtn").onclick=logout;');
  P.push(' $("adsSaveBtn").onclick=saveAds;');
  P.push(' $("adFrameSaveBtn").onclick=saveAdFrame;');
  P.push(' $("homeModeSaveBtn").onclick=saveHomeMode;');
  P.push(' $("tabAddBtn").onclick=function(){TABS.push({label:"",search:""});renderTabRows()};');
  P.push(' $("tabsSaveBtn").onclick=saveTabs;');
  P.push(' $("intervalLinkSaveBtn").onclick=saveIntervalLink;');
  P.push(' $("parseSourceBtn").onclick=parseViewSource;');
  P.push(' document.querySelectorAll("[data-tab]").forEach(function(b){b.onclick=function(){tab(b.getAttribute("data-tab"))}});');
  P.push(' var pvEl=$("previewUrl");if(pvEl){pvEl.addEventListener("input",function(){pvEl.dataset.userEdited="1"})}');
  P.push(' setupBookmarklet();');
  P.push(' if(token)verify().then(function(ok){if(ok)show()});');
  P.push('});');

  P.push('async function verify(){try{var r=await fetch(API_BASE + "/api/check-auth",{headers:{"X-Admin-Password":token}});return r.ok}catch(e){return false}}');
  P.push('async function doLogin(){var pwd=$("pwd").value;var m=$("lm");try{var r=await fetch(API_BASE + "/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:pwd})});var d=await r.json();if(r.ok){token=d.token;localStorage.setItem("admin_token",token);show()}else{m.textContent=d.error||"Failed";m.className="msg err show"}}catch(e){m.textContent="Error: "+e.message;m.className="msg err show"}}');
  P.push('function show(){$("login").classList.add("hidden");$("content").classList.remove("hidden");loadList();loadAds();loadIntervalLink();loadAdFrame();loadHomeMode();loadTabs()}');
  P.push('var TABS=[];');
  P.push('function renderTabRows(){var box=$("tabRows");box.innerHTML="";if(!TABS.length){box.textContent="No tabs yet. Add one.";return}TABS.forEach(function(t,i){var row=document.createElement("div");row.style.cssText="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;align-items:center";var l=document.createElement("input");l.placeholder="Label";l.value=t.label||"";l.style.cssText="flex:1 1 130px;margin:0";l.oninput=function(){TABS[i].label=l.value};var q=document.createElement("input");q.placeholder="Search words";q.value=t.search||"";q.style.cssText="flex:2 1 170px;margin:0";q.oninput=function(){TABS[i].search=q.value};row.appendChild(l);row.appendChild(q);[["↑",-1],["↓",1]].forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x[0];b.style.cssText="width:auto;padding:8px 12px;margin:0";b.onclick=function(){var j=i+x[1];if(j<0||j>=TABS.length)return;var tmp=TABS[i];TABS[i]=TABS[j];TABS[j]=tmp;renderTabRows()};row.appendChild(b)});var d=document.createElement("button");d.type="button";d.textContent="🗑";d.style.cssText="width:auto;padding:8px 12px;margin:0;background:#c62828;color:#fff";d.onclick=function(){TABS.splice(i,1);renderTabRows()};row.appendChild(d);box.appendChild(row)})}');
  P.push('async function loadTabs(){try{var r=await fetch(API_BASE+"/api/tabs");var d=await r.json();TABS=(d.tabs||[]).map(function(t){return{label:t.label||"",search:t.search||""}})}catch(e){TABS=[]}renderTabRows()}');
  P.push('async function saveTabs(){var m=$("tabsMsg");var clean=TABS.map(function(t){var q=String(t.search||"").trim();return{label:String(t.label||"").trim()||q,search:q}}).filter(function(t){return t.label&&t.search});try{var r=await fetch(API_BASE+"/api/tabs",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify({tabs:clean})});var d=await r.json();if(!r.ok)throw new Error(d.error||"Failed");TABS=clean;renderTabRows();m.textContent="✅ Saved "+clean.length+" tabs";m.className="msg ok show"}catch(e){m.textContent=e.message;m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},2500)}');
  P.push('function logout(){localStorage.removeItem("admin_token");location.reload()}');
  P.push('function tab(n){');
  P.push(' ["tm","tad","til","tbm","thm","tht"].forEach(function(x){var e=$(x);if(e)e.classList.add("hidden")});');
  P.push(' ["t1","t2","t3","t4","t5","t6"].forEach(function(x){var e=$(x);if(e)e.classList.remove("active")});');
  P.push(' if(n==="m"){$("tm").classList.remove("hidden");$("t1").classList.add("active")}');
  P.push(' if(n==="ad"){$("tad").classList.remove("hidden");$("t2").classList.add("active")}');
  P.push(' if(n==="il"){$("til").classList.remove("hidden");$("t3").classList.add("active")}');
  P.push(' if(n==="bm"){$("tbm").classList.remove("hidden");$("t4").classList.add("active")}');
  P.push(' if(n==="hm"){$("thm").classList.remove("hidden");$("t5").classList.add("active")}');
  P.push(' if(n==="ht"){$("tht").classList.remove("hidden");$("t6").classList.add("active")}');
  P.push('}');
  P.push('function reset(){$("eid").value="";$("title").value="";$("vurl").value="";$("thumb").value="";$("previewUrl").value="";$("videoIdField").value="";$("embedUrl").value="";$("watchUrl").value="";$("contentUrl").value="";$("hlsUrl").value="";$("ft").textContent="Add / Edit Movie";$("sb").textContent="Add Movie";$("cb").classList.add("hidden");$("previewUrl").dataset.userEdited=""}');
  P.push('function parseViewSource(){');
  P.push('  var text=$("viewSource").value||"";var m=$("psm");');
  P.push('  if(!text||!text.trim()){m.textContent="Paste source first";m.className="msg err show";return}');
  P.push('  var found=[];var title="";');
  P.push('  function decodeTitleEntities(value){var out=String(value||"");for(var n=0;n<5;n++){var box=document.createElement("textarea");box.innerHTML=out;var next=box.value;if(next===out)break;out=next}return out.replace(/[\\r\\n\\t]+/g," ").replace(/\\s+/g," ").trim()}');
  P.push('  try{var titleDoc=new DOMParser().parseFromString(text,"text/html");var metaTitle=titleDoc.querySelector("meta[property=\\\"og:title\\\"],meta[name=\\\"twitter:title\\\"]");if(metaTitle)title=metaTitle.getAttribute("content")||"";if(!title){var jsonNodes=titleDoc.querySelectorAll("script[type=\\\"application/ld+json\\\"]");for(var ji=0;ji<jsonNodes.length&&!title;ji++){try{var jd=JSON.parse(jsonNodes[ji].textContent);var stack=Array.isArray(jd)?jd:[jd];while(stack.length&&!title){var obj=stack.shift();if(!obj||typeof obj!=="object")continue;if(obj.name&&typeof obj.name==="string")title=obj.name;if(obj["@graph"])stack=stack.concat(obj["@graph"]);if(obj.itemListElement)stack=stack.concat(obj.itemListElement)}}catch(e){}}}if(!title)title=(titleDoc.querySelector("title")||{}).textContent||""}catch(e){}');
  P.push('  if(!title){var tm=text.match(/<meta[^>]*(?:property|name)=[\\\'\\\"](?:og:title|twitter:title)[\\\'\\\"][^>]*content=[\\\'\\\"]([\\s\\S]*?)[\\\'\\\"]/i)||text.match(/<title[^>]*>([\\s\\S]*?)<\\/title>/i);if(tm)title=tm[1]}');
  P.push('  title=decodeTitleEntities(title);if(title)found.push("Title");');
  P.push('  var embedUrl="";try{var embedDoc=new DOMParser().parseFromString(text,"text/html");var copyInput=embedDoc.getElementById("copy-video-embed");if(copyInput){var iframeHtml=copyInput.getAttribute("value")||copyInput.value||"";var iframeDoc=new DOMParser().parseFromString(iframeHtml,"text/html");var embeddedFrame=iframeDoc.querySelector("iframe");if(embeddedFrame)embedUrl=embeddedFrame.getAttribute("src")||""}}catch(e){}if(!embedUrl){var iframes=text.match(/<iframe[\\s\\S]*?>/gi)||[];for(var i=0;i<iframes.length;i++){var sm=iframes[i].match(/src\\s*=\\s*["\\\']([^"\\\']+)["\\\']/i);if(sm&&/embedframe|embed\\/|player\\//i.test(sm[1])){embedUrl=sm[1].replace(/&amp;/g,"&");break}}}if(!embedUrl){var iv=text.match(/id=["\\\']copy-video-embed["\\\'][^>]*value=["\\\']([^"\\\']+)["\\\']/i);if(iv){var decoded=decodeTitleEntities(iv[1]);var im=decoded.match(/src\\s*=\\s*["\\\']([^"\\\']+)["\\\']/i);if(im)embedUrl=im[1].replace(/&amp;/g,"&")}}if(embedUrl)found.push("Embed URL");');
  P.push('  var watchUrl="";try{var wDoc=new DOMParser().parseFromString(text,"text/html");var alt=wDoc.querySelector("link[rel=alternate][hreflang=x-default]");if(alt)watchUrl=(alt.getAttribute("href")||"").trim();if(!watchUrl){var can=wDoc.querySelector("link[rel=canonical]");if(can)watchUrl=(can.getAttribute("href")||"").trim()}}catch(e){}if(!watchUrl){var wm=text.match(/<link[^>]*hreflang=["\\x27]x-default["\\x27][^>]*>/i);if(wm){var wh=wm[0].match(/href=["\\x27]([^"\\x27]+)["\\x27]/i);if(wh)watchUrl=wh[1]}}watchUrl=watchUrl.replace(/&amp;/g,"&");if(watchUrl){$("watchUrl").value=watchUrl;found.push("Watch URL")}');
  P.push('  var extracted=extractUrlsFromHtml(text);');
  P.push('  var contentUrl=extracted.hd||"";');
  P.push('  if(extracted.hd){$("contentUrl").value=extracted.hd;found.push("HD Video URL")}');
  P.push('  if(extracted.hls){$("hlsUrl").value=extracted.hls;found.push("HLS.m3u8 URL")}');
  P.push('  var thumb="";');
  P.push('  var thm=text.match(/"thumbnailUrl"\\s*:\\s*\\[\\s*"([^"]+)"/i)||text.match(/"thumbnailUrl"\\s*:\\s*"([^"]+)"/i);');
  P.push('  if(thm){thumb=thm[1].replace(/&amp;/g,"&");found.push("Thumbnail")}');
  P.push('  if(title)$("title").value=title;');
  P.push('  if(embedUrl)$("embedUrl").value=embedUrl;');
  P.push('  if(contentUrl)$("contentUrl").value=contentUrl;');
  P.push('  if(thumb){$("thumb").value=thumb;var autoPv=derivePreview(thumb);if(autoPv){$("previewUrl").value=autoPv;found.push("Preview (auto)")}}');
  P.push('  if(contentUrl)$("vurl").value=contentUrl;else if(embedUrl)$("vurl").value=embedUrl;');
  P.push('  if(embedUrl){var vm=embedUrl.match(/\\/([a-zA-Z0-9\\-]+)\\/?$/);if(vm)$("videoIdField").value=vm[1]}');
  P.push('  if(found.length){m.innerHTML="✅ Found: <b>"+found.join(", ")+"</b>";m.className="msg ok show";m.style.color="#b6ffb6"}');
  P.push('  else{m.innerHTML="❌ Nothing found";m.className="msg err show";m.style.color="#ffb6b6"}');
  P.push('}');
  P.push('async function saveMovie(){');
  P.push('  var eid=$("eid").value;var title=$("title").value.trim();var embedUrl=$("embedUrl").value.trim();var watchUrl=$("watchUrl").value.trim();');
  P.push('  var contentUrl=$("contentUrl").value.trim();var hlsUrl=$("hlsUrl").value.trim();var thumb=$("thumb").value.trim();');
  P.push('  var previewUrl=$("previewUrl").value.trim();');
  P.push('  var vurl=$("vurl").value.trim();var vid=$("videoIdField").value.trim();var m=$("am");');
  P.push('  if(!title||(!vurl&&!contentUrl&&!embedUrl&&!watchUrl)){m.textContent="Title ও URL দরকার";m.className="msg err show";return}');
  P.push('  var u=eid?API_BASE+"/api/movies/update":API_BASE+"/api/movies";');
  P.push('  var body={title:title,embedUrl:embedUrl,watchUrl:watchUrl,contentUrl:contentUrl,hlsUrl:hlsUrl,thumbnail:thumb,previewUrl:previewUrl,videoUrl:vurl};');
  P.push('  if(eid)body.id=eid;if(!eid&&vid)body.videoId=vid;');
  P.push('  try{var r=await fetch(u,{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify(body)});');
  P.push('    var d=await r.json();');
  P.push('    if(r.ok){m.textContent=eid?"Updated":"Added";m.className="msg ok show";reset();loadList();setTimeout(function(){m.classList.remove("show")},2500)}');
  P.push('    else{m.textContent=d.error||"Failed";m.className="msg err show"}');
  P.push('  }catch(e){m.textContent="Error: "+e.message;m.className="msg err show"}');
  P.push('}');
  P.push('async function refreshAllBtn(){if(!confirm("Server-side refresh?"))return;try{var r=await fetch(API_BASE + "/api/refresh-all",{method:"POST",headers:{"X-Admin-Password":token}});var d=await r.json();if(r.ok){alert("OK: "+d.ok+"  Fail: "+d.fail)}else{alert(d.error)}}catch(e){alert(e.message)}loadList()}');

  P.push('async function backupAllMovies(){try{var r=await fetch(API_BASE + "/api/backup/movies",{headers:{"X-Admin-Password":token},cache:"no-store"});if(!r.ok){var t=await r.text();throw new Error("Backup failed (HTTP "+r.status+"): "+t.slice(0,180))}var blob=await r.blob();var a=document.createElement("a");var u=URL.createObjectURL(blob);a.href=u;a.download="movies-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(u);toast("✅ Backup downloaded")}catch(e){alert(e.message)}}');
  P.push('async function restoreMoviesFromFile(file){if(!file)return;try{var text=await file.text();var data=JSON.parse(text);var movies=Array.isArray(data)?data:data&&data.movies;if(!Array.isArray(movies))throw new Error("এই ফাইলে movies list পাওয়া যায়নি");if(!movies.length&&!confirm("Backup-এ 0টি ভিডিও আছে। এতে বর্তমান ভিডিও লিস্ট খালি হয়ে যাবে। Continue?"))return;if(!confirm("এই Backup থেকে "+movies.length+"টি ভিডিও Restore হবে। বর্তমান MySQL database-এর movie list সম্পূর্ণ Replace হবে। আগে Backup নিয়েছ তো? Continue?"))return;var r=await fetch(API_BASE + "/api/restore/movies",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify(data)});var d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||("Restore failed: HTTP "+r.status));alert("✅ Restore complete: "+d.restored+" videos");loadList()}catch(e){alert("Restore failed: "+e.message)}finally{$("restoreMoviesFile").value=""}}');
  P.push('async function backupSiteSettings(){try{var h={"X-Admin-Password":token};var rs=await Promise.all([fetch(API_BASE+"/api/ads",{headers:h}),fetch(API_BASE+"/api/home-mode",{headers:h}),fetch(API_BASE+"/api/interval-link",{headers:h}),fetch(API_BASE+"/api/ad-frame",{headers:h}),fetch(API_BASE+"/api/tabs",{headers:h})]);for(var i=0;i<rs.length;i++){if(!rs[i].ok)throw new Error("Settings API failed (HTTP "+rs[i].status+")")}var a=await rs[0].json(),m=await rs[1].json(),iv=await rs[2].json(),fr=await rs[3].json(),tb=await rs[4].json();var data={format:"adultmovie-settings-backup",version:1,createdAt:new Date().toISOString(),settings:{ads_config:JSON.stringify({top:a.top||"",middle:a.middle||"",footer:a.footer||"",sponsor:a.sponsor||"",x:a.x||{}}),ads_code:a.code||"",home_hidden:m.hidden?"1":"0",interval_link:iv.url||"",interval_seconds:String(iv.seconds||60),interval_first_delay:String(iv.firstDelay||15),ad_frame_url:fr.url||"",home_tabs:JSON.stringify(tb.tabs||[])}};var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});var link=document.createElement("a"),u=URL.createObjectURL(blob);link.href=u;link.download="adultmovie-settings-backup.json";document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(u);toast("✅ Settings backup downloaded")}catch(e){alert("Settings backup failed: "+e.message)}}');
  P.push('async function restoreSiteSettingsFromFile(file){if(!file)return;try{var data=JSON.parse(await file.text());if(!confirm("এই ফাইল থেকে Ads ও Site Settings Restore হবে। Continue?"))return;var r=await fetch(API_BASE+"/api/restore/settings",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify(data)});var d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||"Settings restore failed");alert("✅ Settings restored: "+d.restored);loadAds();loadIntervalLink();loadAdFrame();loadHomeMode();loadTabs()}catch(e){alert("Settings restore failed: "+e.message)}finally{$("restoreSettingsFile").value=""}}');
  P.push('document.addEventListener("DOMContentLoaded",function(){var b=$("backupMoviesBtn"),r=$("restoreMoviesBtn"),f=$("restoreMoviesFile"),sb=$("backupSettingsBtn"),sr=$("restoreSettingsBtn"),sf=$("restoreSettingsFile");if(b)b.onclick=backupAllMovies;if(r&&f)r.onclick=function(){f.click()};if(f)f.onchange=function(){restoreMoviesFromFile(f.files&&f.files[0])};if(sb)sb.onclick=backupSiteSettings;if(sr&&sf)sr.onclick=function(){sf.click()};if(sf)sf.onchange=function(){restoreSiteSettingsFromFile(sf.files&&sf.files[0])}});');

  P.push('async function loadList(){');
  P.push('  var pg=1,all=[];while(true){var r=await fetch(API_BASE + "/api/movies?page="+pg+"&noshuffle=1");var d=await r.json();all=all.concat(d.items);if(pg>=d.totalPages)break;pg++}');
  P.push('  var el=$("list");');
  P.push('  if(!all.length){el.innerHTML=\'<p style="color:#666">No movies</p>\';return}');
  P.push('  el.innerHTML="";');
  P.push('  var hdr=document.createElement("div");');
  P.push('  hdr.style.cssText="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;align-items:center";');
  P.push('  hdr.innerHTML=\'<div style="font-size:14px;color:#888;flex:1">Total: \'+all.length+\'</div>\';');
  P.push('  fetch(API_BASE+"/api/admin/downloads",{headers:{"X-Admin-Password":token}}).then(function(r){return r.json()}).then(function(d){if(d&&d.total!==undefined){var s=document.createElement("div");s.style.cssText="font-size:14px;color:#ff9800;margin-right:12px";s.textContent="Downloads: "+d.total+" (HD "+d.hd+", Ultra HD "+d.uhd+")";hdr.appendChild(s)}}).catch(function(){});');
  P.push('  var bmBtn=document.createElement("button");bmBtn.className="primary small";bmBtn.style.cssText="background:#9c27b0;margin:0";bmBtn.textContent="📌 Bookmarklet";bmBtn.onclick=function(){tab("bm")};');
  P.push('  var autoBtn=document.createElement("button");autoBtn.className="primary small";autoBtn.style.cssText="background:#00c853;margin:0";autoBtn.textContent="🚀 Auto Scrape ALL";autoBtn.onclick=function(){autoScrapeAll(all)};');
  P.push('  var refAll=document.createElement("button");refAll.className="primary small";refAll.style.cssText="background:#ff9800;margin:0";refAll.textContent="🔄 Server Refresh";refAll.onclick=refreshAllBtn;');
  P.push('  hdr.appendChild(bmBtn);hdr.appendChild(autoBtn);hdr.appendChild(refAll);el.appendChild(hdr);');
  P.push('  all.forEach(function(mv){');
  P.push('    var s=mv.thumbnail?"background-image:url(\'"+mv.thumbnail+"\')":"";');
  P.push('    var expired=mv.urlExpiry&&Date.now()>mv.urlExpiry-60000;');
  P.push('    var hasC=mv.contentUrl?(expired?"🟡":"✅"):"⚠️";');
  P.push('    var noEmbed=(!mv.embedUrl&&!mv.watchUrl)?" ❌URL":(!mv.embedUrl?" 🔗Watch":"");');
  P.push('    var pvBadge=mv.previewUrl?\'<div class="pv">PV</div>\':"";');
  P.push('    var row=document.createElement("div");row.className="item";');
  P.push('    var info=document.createElement("div");info.className="info";');
  P.push('    info.innerHTML=\'<div class="mini" style="\'+s+\'">\'+pvBadge+\'</div><div><h4>\'+esc(mv.title)+\' \'+hasC+noEmbed+\'</h4><div class="stats">👁 \'+fmt(mv.views||0)+\'</div></div>\';');
  P.push('    var acts=document.createElement("div");acts.className="acts";');
  P.push('    var sb=document.createElement("button");sb.className="primary small";sb.style.cssText="background:#00c853;margin:0";sb.textContent="🚀 Scrape";sb.onclick=function(){autoScrapeOne(mv,sb)};');
  P.push('    var cb=document.createElement("button");cb.className="primary small";cb.style.cssText="background:#9c27b0;margin:0";cb.textContent="📌 Open";cb.onclick=function(){openEmbed(mv)};');
  P.push('    var eb=document.createElement("button");eb.className="primary small";eb.style.cssText="margin:0";eb.textContent="Edit";eb.onclick=function(){editMovie(mv.id)};');
  P.push('    var db=document.createElement("button");db.className="primary small danger";db.style.cssText="margin:0";db.textContent="Del";db.onclick=function(){delMovie(mv.id)};');
  P.push('    acts.appendChild(sb);acts.appendChild(cb);acts.appendChild(eb);acts.appendChild(db);');
  P.push('    row.appendChild(info);row.appendChild(acts);el.appendChild(row);');
  P.push('  });');
  P.push('}');

  P.push('function openEmbed(mv){');
  P.push('  var ou=mv.embedUrl||mv.watchUrl;if(!ou){toast("❌ No Embed/Watch URL","err");return}');
  P.push('  navigator.clipboard.writeText(ou).then(function(){toast("✅ Copied!")}).catch(function(){prompt("Copy:",ou)});');
  P.push('  setTimeout(function(){window.open(ou,"_blank")},500);');
  P.push('}');

  P.push('async function scrapeWithFallback(mv){var srcs=[mv.embedUrl,mv.watchUrl].filter(function(x){return !!x});for(var i=0;i<srcs.length;i++){try{var h=await fetchHtmlBrowser(srcs[i]);if(!h)continue;var x=extractUrlsFromHtml(h);if(x.hd||x.hls)return {html:h,vu:x,src:i===0&&mv.embedUrl?"embed":"watch"}}catch(e){}}return null}');
  P.push('async function autoScrapeOne(mv,btn){');
  P.push('  if(!mv.embedUrl&&!mv.watchUrl){toast("❌ No Embed/Watch URL","err");return}');
  P.push('  var old=btn.textContent;btn.disabled=true;btn.textContent="⏳";');
  P.push('  try{');
  P.push('    var got=await scrapeWithFallback(mv);');
  P.push('    var html=got?got.html:"";var vu=got?got.vu:{hd:"",hls:""};');
  P.push('    if(!vu.hd&&!vu.hls){btn.textContent="❌";toast("URL not found","err");setTimeout(function(){btn.textContent=old;btn.disabled=false},2000);return}');
  P.push('    var r=await fetch(API_BASE + "/api/refresh-movie",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify({id:mv.id,html:html})});');
  P.push('    var d=await r.json();');
  P.push('    if(d.success){btn.textContent="✓";btn.style.background="#4caf50";toast(got.src==="watch"?"✅ Saved (Watch URL)":"✅ Saved!")}');
  P.push('    else{btn.textContent="❌";toast(d.error||"Failed","err")}');
  P.push('  }catch(e){btn.textContent="❌";toast(e.message,"err")}');
  P.push('  setTimeout(function(){btn.textContent=old;btn.disabled=false;btn.style.background="#00c853"},3000);');
  P.push('}');

  P.push('async function autoScrapeAll(movies){');
  P.push('  var expired=movies.filter(function(m){if(!m.embedUrl&&!m.watchUrl)return false;if(!m.contentUrl||!m.hlsUrl)return true;if(m.urlExpiry&&Date.now()>m.urlExpiry-300000)return true;return false});');
  P.push('  if(!expired.length){alert("কোনো expired নেই!");return}');
  P.push('  if(!confirm(expired.length+" টি scrape করবে?"))return;');
  P.push('  showProgressModal(expired.length);');
  P.push('  var success=0,failed=0,updates=[];');
  P.push('  for(var i=0;i<expired.length;i++){');
  P.push('    var mv=expired[i];updateProgress(i+1,expired.length,mv.title);');
  P.push('    try{');
  P.push('      var got=await scrapeWithFallback(mv);');
  P.push('      if(got){updates.push({id:mv.id,html:got.html});success++}else{failed++}');
  P.push('    }catch(e){failed++}');
  P.push('    await sleep(800);');
  P.push('  }');
  P.push('  updateProgress(expired.length,expired.length,"Saving...");');
  P.push('  if(updates.length>0){try{await fetch(API_BASE + "/api/bulk-update-links",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify({updates:updates})})}catch(e){}}');
  P.push('  hideProgressModal();');
  P.push('  alert("✅ "+success+"  ❌ "+failed);');
  P.push('  loadList();');
  P.push('}');

  P.push('async function fetchHtmlBrowser(url){');
  P.push('  try{var h=await fetchViaIframe(url,5000);if(h&&h.length>200&&(h.indexOf("setVideoUrl")>-1||h.indexOf("setVideoHLS")>-1||h.indexOf(".mp4")>-1||h.indexOf(".m3u8")>-1))return h}catch(e){}');
  P.push('  var proxies=["https://api.allorigins.win/raw?url=","https://corsproxy.io/?url=","https://r.jina.ai/"];');
  P.push('  for(var i=0;i<proxies.length;i++){');
  P.push('    try{var r=await fetch(proxies[i]+encodeURIComponent(url),{headers:i===2?{"Accept":"text/plain","X-Return-Format":"html"}:{}});if(r.ok){var t=await r.text();if(t&&t.length>200)return t}}catch(e){}');
  P.push('  }');
  P.push('  throw new Error("All methods failed");');
  P.push('}');

  P.push('function fetchViaIframe(url,timeout){');
  P.push('  return new Promise(function(resolve,reject){');
  P.push('    var ifr=document.createElement("iframe");');
  P.push('    ifr.style.cssText="position:fixed;top:0;right:0;width:400px;height:300px;opacity:0.01;pointer-events:none;z-index:-1";');
  P.push('    ifr.src=url;var done=false;');
  P.push('    var timer=setTimeout(function(){if(done)return;done=true;reject(new Error("timeout"))},timeout);');
  P.push('    ifr.onload=function(){');
  P.push('      if(done)return;');
  P.push('      setTimeout(function(){try{var doc=ifr.contentDocument||ifr.contentWindow.document;if(!doc)throw new Error("no doc");var html=doc.documentElement.outerHTML;if(!html||html.length<100)throw new Error("empty");done=true;clearTimeout(timer);resolve(html)}catch(e){done=true;clearTimeout(timer);reject(e)}},1500);');
  P.push('    };');
  P.push('    document.body.appendChild(ifr);');
  P.push('  });');
  P.push('}');

  P.push('function extractUrlsFromHtml(html){');
  P.push('  var t=String(html||"").replace(/\\\\\\\//g,"/").replace(/\\u0026/gi,"&").replace(/\\u003d/gi,"=").replace(/\\u003f/gi,"?").replace(/&amp;/gi,"&");');
  P.push('  function pick(list){for(var i=0;i<list.length;i++){var m=t.match(list[i]);if(m&&m[1])return m[1].replace(/\\\\\\\//g,"/").replace(/&amp;/gi,"&").trim()}return ""}');
  P.push('  var hd=pick([/(?:html5player\\.)?setVideoUrlHigh\\s*\\(\\s*["\\x27]([^"\\x27]+)["\\x27]/i,/setVideoUrl\\s*\\(\\s*["\\x27]([^"\\x27]+)["\\x27]/i,/(?:"contentUrl"|"videoUrl")\\s*:\\s*"([^"]+\\.(?:mp4|webm)(?:\\?[^" ]*)?)"/i]);');
  P.push('  var hls=pick([/(?:html5player\\.)?setVideoHLS\\s*\\(\\s*["\\x27]([^"\\x27]+)["\\x27]/i,/(?:"hlsUrl"|"hls"|"manifestUrl")\\s*:\\s*"([^"]+\\.m3u8(?:\\?[^" ]*)?)"/i,/(https?:\\/\\/[^"\\x27\\s<>]+\\.m3u8[^"\\x27\\s<>]*)/i]);');
  P.push('  if(!hd){var raw=t.match(/(https?:\\/\\/[^"\\x27\\s<>]+\\.(?:mp4|webm)(?:\\?[^"\\x27\\s<>]*)?)/i);if(raw)hd=raw[1]}');
  P.push('  if(/\\.m3u8(?:[?#]|$)/i.test(hd)){if(!hls)hls=hd;hd=""}');
  P.push('  return {hd:hd,hls:hls};');
  P.push('}');
  P.push('function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}');
  P.push('var progressModal=null;');
  P.push('function showProgressModal(total){');
  P.push('  if(progressModal)return;');
  P.push('  progressModal=document.createElement("div");');
  P.push('  progressModal.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px";');
  P.push('  progressModal.innerHTML=\'<div style="background:#1c1c1c;border-radius:12px;padding:30px;max-width:500px;width:100%"><h2 style="color:#00c853;margin-bottom:16px">🚀 Auto Scraping</h2><div id="pmText" style="color:#aaa;margin-bottom:12px">Starting...</div><div style="background:#111;height:10px;border-radius:5px;overflow:hidden"><div id="pmBar" style="background:#00c853;height:100%;width:0%;transition:width .3s"></div></div><div id="pmStats" style="margin-top:12px;color:#888;font-size:13px"></div></div>\';');
  P.push('  document.body.appendChild(progressModal);');
  P.push('}');
  P.push('function updateProgress(cur,total,title){if(!progressModal)return;var pct=Math.round(cur/total*100);document.getElementById("pmText").textContent="("+cur+"/"+total+") "+title;document.getElementById("pmBar").style.width=pct+"%";document.getElementById("pmStats").textContent=pct+"%"};');
  P.push('function hideProgressModal(){if(progressModal){progressModal.remove();progressModal=null}}');
  P.push('async function editMovie(id){var pg=1,all=[];while(true){var r=await fetch(API_BASE + "/api/movies?page="+pg+"&noshuffle=1");var d=await r.json();all=all.concat(d.items);if(pg>=d.totalPages)break;pg++}var mv=all.find(function(x){return x.id===id});if(!mv)return;$("eid").value=mv.id;$("title").value=mv.title;$("embedUrl").value=mv.embedUrl||"";$("watchUrl").value=mv.watchUrl||"";$("contentUrl").value=mv.contentUrl||"";$("hlsUrl").value=mv.hlsUrl||"";$("thumb").value=mv.thumbnail||"";$("previewUrl").value=mv.previewUrl||"";$("previewUrl").dataset.userEdited="1";$("vurl").value=mv.videoUrl||"";$("videoIdField").value="";$("ft").textContent="Edit Movie";$("sb").textContent="Update";$("cb").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"})}');
  P.push('async function delMovie(id){if(!confirm("Delete?"))return;var r=await fetch(API_BASE + "/api/movies/"+encodeURIComponent(id),{method:"DELETE",headers:{"X-Admin-Password":token}});if(r.ok)loadList()}');
  P.push('async function loadAds(){var r=await fetch(API_BASE + "/api/ads");var d=await r.json();$("adTopCode").value=d.top||"";$("adMiddleCode").value=d.middle||"";$("adFooterCode").value=d.footer||"";$("adSponsorCode").value=d.sponsor||""}');
  P.push('async function saveAds(){var body={top:$("adTopCode").value,middle:$("adMiddleCode").value,footer:$("adFooterCode").value,sponsor:$("adSponsorCode").value};var m=$("adm");var r=await fetch(API_BASE + "/api/ads",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify(body)});if(r.ok){m.textContent="Saved";m.className="msg ok show"}else{m.textContent="Failed";m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},2500)}');
  P.push('async function loadIntervalLink(){try{var r=await fetch(API_BASE + "/api/interval-link");var d=await r.json();$("intervalLinkInput").value=d.url||"";$("intervalSecondsInput").value=d.seconds||60;$("intervalFirstDelayInput").value=d.firstDelay||15}catch(e){}}');
  P.push('async function saveIntervalLink(){var u=$("intervalLinkInput").value.trim();var s=parseInt($("intervalSecondsInput").value)||60;var f=parseInt($("intervalFirstDelayInput").value)||15;var m=$("ilm");if(s<5){m.textContent="Min 5s";m.className="msg err show";return}try{var r=await fetch(API_BASE + "/api/interval-link",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify({url:u,seconds:s,firstDelay:f})});if(r.ok){m.textContent="✅ Saved";m.className="msg ok show"}else{m.textContent="Failed";m.className="msg err show"}}catch(e){m.textContent=e.message;m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},3000)}');
  P.push('async function loadAdFrame(){try{var r=await fetch(API_BASE + "/api/ad-frame");var d=await r.json();$("adFrameUrl").value=d.url||""}catch(e){}}');
  P.push('async function loadHomeMode(){try{var r=await fetch(API_BASE + "/api/home-mode");var d=await r.json();$("homeHiddenToggle").checked=!!d.hidden}catch(e){}}');
  P.push('async function saveHomeMode(){var hidden=$("homeHiddenToggle").checked,m=$("hmm");try{var r=await fetch(API_BASE + "/api/home-mode",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify({hidden:hidden})});if(r.ok){m.textContent=hidden?"✅ Home content hidden (Coming Soon)":"✅ Home content visible";m.className="msg ok show"}else{m.textContent="Failed";m.className="msg err show"}}catch(e){m.textContent=e.message;m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},3000)}');
  P.push('async function saveAdFrame(){var u=$("adFrameUrl").value.trim();var m=$("afm");try{var r=await fetch(API_BASE + "/api/ad-frame",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Password":token},body:JSON.stringify({url:u})});if(r.ok){m.textContent="✅ Saved";m.className="msg ok show"}else{m.textContent="Failed";m.className="msg err show"}}catch(e){m.textContent=e.message;m.className="msg err show"}setTimeout(function(){m.classList.remove("show")},2500)}');
  P.push('var BULK_RUNNING=false,BULK_STOP=false;');
  P.push('function bulkLog(msg,color){var b=$("bulkLog");if(!b)return;b.style.padding="10px";var d=document.createElement("div");d.style.cssText="padding:3px 0;border-bottom:1px solid #222;color:"+(color||"#ccc");d.textContent=msg;b.appendChild(d);b.scrollTop=b.scrollHeight}');
  P.push('async function bulkGetExisting(){var set={};try{var pg=1;while(true){var r=await fetch(API_BASE+"/api/movies?page="+pg+"&noshuffle=1");var d=await r.json();(d.items||[]).forEach(function(x){if(x.embedUrl)set["e:"+x.embedUrl]=1;if(x.watchUrl)set["w:"+x.watchUrl]=1;if(x.contentUrl)set["c:"+x.contentUrl]=1;if(x.title)set["t:"+String(x.title).trim().toLowerCase()]=1});if(!d.totalPages||pg>=d.totalPages)break;pg++}}catch(e){}return set}');
  P.push('function bulkFetchFast(url){');
  P.push('  var px=[{pre:"https://api.allorigins.win/raw?url=",h:{}},{pre:"https://corsproxy.io/?url=",h:{}},{pre:"https://r.jina.ai/",h:{"Accept":"text/plain","X-Return-Format":"html"}}];');
  P.push('  var ctrls=[];');
  P.push('  var tries=px.map(function(p){var c=new AbortController();ctrls.push(c);var tm=setTimeout(function(){c.abort()},15000);return fetch(p.pre+encodeURIComponent(url),{headers:p.h,signal:c.signal}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.text()}).then(function(t){clearTimeout(tm);if(!t||t.length<200)throw new Error("empty");return t})});');
  P.push('  return Promise.any(tries).then(function(t){ctrls.forEach(function(c){try{c.abort()}catch(e){}});return t}).catch(function(){return fetchHtmlBrowser(url)});');
  P.push('}');
  P.push('async function bulkImportWatchUrls(){');
  P.push('  if(BULK_RUNNING)return;');
  P.push('  var raw=($("bulkUrls").value||"").split(/[\\s,]+/);var seen={},urls=[];');
  P.push('  raw.forEach(function(u){u=u.trim();if(/^https?:\\/\\//i.test(u)&&!seen[u]){seen[u]=1;urls.push(u)}});');
  P.push('  if(!urls.length){toast("কোনো সঠিক URL নেই","err");return}');
  P.push('  BULK_RUNNING=true;BULK_STOP=false;$("bulkImportBtn").disabled=true;$("bulkStopBtn").classList.remove("hidden");$("bulkLog").innerHTML="";');
  P.push('  bulkLog("মোট "+urls.length+"টি URL। আগের ভিডিও লিস্ট চেক করছি...","#ffd699");');
  P.push('  var existing=await bulkGetExisting();var added=0,skipped=0,failed=0;var origLoadList=loadList;loadList=function(){};');
  P.push('  try{');
  P.push('    var CONC=4,pending=[];function startFetch(k){if(k<urls.length&&!pending[k]){pending[k]=bulkFetchFast(urls[k]).then(function(h){return {ok:true,h:h}},function(){return {ok:false}})}}');
  P.push('    for(var i=0;i<urls.length;i++){');
  P.push('      for(var k=i;k<i+CONC;k++)startFetch(k);');
  P.push('      if(BULK_STOP){bulkLog("⏹ Stopped","#ffb6b6");break}');
  P.push('      var url=urls[i],tag="("+(i+1)+"/"+urls.length+") ";');
  P.push('      bulkLog(tag+"Fetching: "+url,"#aaddff");');
  P.push('      var res=await pending[i];pending[i]=null;if(!res.ok){failed++;bulkLog(tag+"❌ Source আনা যায়নি","#ffb6b6");continue}var html=res.h;');
  P.push('      reset();$("viewSource").value=html;parseViewSource();if(!$("watchUrl").value.trim())$("watchUrl").value=url;');
  P.push('      var t=$("title").value.trim(),em=$("embedUrl").value.trim(),cu=$("contentUrl").value.trim(),vu=$("vurl").value.trim();');
  P.push('      if(!t||(!em&&!cu&&!vu)){failed++;bulkLog(tag+"❌ Title/Video URL পাওয়া যায়নি","#ffb6b6");continue}');
  P.push('      var wu=$("watchUrl").value.trim();if((em&&existing["e:"+em])||(wu&&existing["w:"+wu])||existing["w:"+url]||(cu&&existing["c:"+cu])||existing["t:"+t.toLowerCase()]){skipped++;bulkLog(tag+"⏭ আগেই আছে: "+t,"#ffd699");continue}');
  P.push('      await saveMovie();');
  P.push('      var am=$("am");if(am&&am.className.indexOf("ok")>-1){added++;if(em)existing["e:"+em]=1;if(wu)existing["w:"+wu]=1;existing["w:"+url]=1;if(cu)existing["c:"+cu]=1;existing["t:"+t.toLowerCase()]=1;bulkLog(tag+"✅ Added: "+t,"#b6ffb6")}else{failed++;bulkLog(tag+"❌ Save failed: "+(am?am.textContent:""),"#ffb6b6")}');
  P.push('      await sleep(200);');
  P.push('    }');
  P.push('  }finally{');
  P.push('    loadList=origLoadList;reset();$("viewSource").value="";$("psm").className="msg";');
  P.push('    BULK_RUNNING=false;$("bulkImportBtn").disabled=false;$("bulkStopBtn").classList.add("hidden");');
  P.push('    bulkLog("শেষ ✅ Added: "+added+" | ⏭ Skipped: "+skipped+" | ❌ Failed: "+failed,"#00c853");toast("Bulk import শেষ: "+added+" added");loadList();');
  P.push('  }');
  P.push('}');
  P.push('document.addEventListener("DOMContentLoaded",function(){var b=$("bulkImportBtn"),s=$("bulkStopBtn");if(b)b.onclick=bulkImportWatchUrls;if(s)s.onclick=function(){BULK_STOP=true;bulkLog("Stop হচ্ছে... (চলমানটা শেষ করে থামবে)","#ffb6b6")}});');
  P.push('<\/script></body></html>');
  return P.join("\n");
}

// ═══════════════════════════════════════════════════════════
// SEO helpers: tabs, tag pages, embed player
// ═══════════════════════════════════════════════════════════
async function apiJson(path) {
  const r = await fetch(API_BASE + path, { headers: { "Accept": "application/json" } });
  if (!r.ok) throw new Error("API " + r.status);
  return cleanData(await r.json());
}
async function getTabs() {
  try { const d = await apiJson("/api/tabs"); return (d.tabs || []).filter(t => t && t.label && t.search); } catch (e) { return []; }
}
function tagSlug(label) { return String(label || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "videos"; }
function escH(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function decH(v) { return String(v || "").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(0x10FFFF, Number(n)))); }

function durTag(x){x=Math.round(Number(x)||0);if(x<=0)return "";const h=Math.floor(x/3600),mm=Math.floor(x%3600/60),ss=x%60;return '<span style="position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,.8);color:#fff;font-size:12px;font-weight:700;padding:2px 6px;border-radius:4px;z-index:2">'+(h?h+":"+(mm<10?"0":""):"")+mm+":"+(ss<10?"0":"")+ss+'</span>';}
async function tagPage(slug, page) {
  const tabs = await getTabs();
  const tab = tabs.find(t => tagSlug(t.label) === String(slug || "").toLowerCase());
  if (!tab) return goHomePage(404);
  page = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  let data = null;
  try { data = await apiJson("/api/movies?page=" + page + "&search=" + encodeURIComponent(tab.search)); } catch (e) {}
  if (!data) return new Response("Temporarily unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "120", "Cache-Control": "no-store" } });
  const items = data.items || [];
  const totalPages = Math.max(1, Number(data.totalPages || 1));
  if (page > totalPages && page > 1) return goHomePage(404);
  const label = tab.label;
  const base = "https://adultmovie.top/tag/" + tagSlug(label);
  const canonical = page > 1 ? base + "?page=" + page : base;
  const titleTxt = label + " Videos" + (page > 1 ? " - Page " + page : "") + " - Free HD | AdultMovie";
  const descTxt = "Watch " + (Number(data.total) || items.length) + " free " + label + " videos in HD on AdultMovie. New " + label + " videos added daily" + (items[0] ? ", including " + items.slice(0, 3).map(m => decH(m.title)).join(", ") : "") + ".";
  const cards = items.map(m => '<a class="card" href="/watch?id=' + encodeURIComponent(m.id) + '"><div class="th" style="position:relative">' + durTag(m.duration) + '<img src="' + escH(String(m.thumbnail || "")) + '" alt="' + escH(decH(m.title)) + '" loading="lazy" width="320" height="180"></div><h2>' + escH(decH(m.title)) + '</h2><div class="v">👁 ' + escH(Number(m.views) || 0) + '</div></a>').join("");
  let pager = "";
  if (totalPages > 1) {
    const link = n => '<a href="' + (n > 1 ? "/tag/" + tagSlug(label) + "?page=" + n : "/tag/" + tagSlug(label)) + '"' + (n === page ? ' class="on"' : "") + ">" + n + "</a>";
    const from = Math.max(1, page - 2), to = Math.min(totalPages, page + 2);
    if (page > 1) pager += '<a href="' + (page - 1 > 1 ? "?page=" + (page - 1) : "/tag/" + tagSlug(label)) + '" rel="prev">Prev</a>';
    if (from > 1) pager += link(1) + (from > 2 ? "<span>…</span>" : "");
    for (let n = from; n <= to; n++) pager += link(n);
    if (to < totalPages) pager += (to < totalPages - 1 ? "<span>…</span>" : "") + link(totalPages);
    if (page < totalPages) pager += '<a href="?page=' + (page + 1) + '" rel="next">Next</a>';
  }
  const cats = tabs.map(t => '<a href="/tag/' + tagSlug(t.label) + '"' + (t === tab ? ' class="on"' : "") + ">" + escH(t.label) + "</a>").join("");
  const ld = { "@context": "https://schema.org", "@type": "CollectionPage", "name": label + " Videos", "url": canonical, "description": descTxt, "mainEntity": { "@type": "ItemList", "itemListElement": items.map((m, i) => ({ "@type": "ListItem", "position": i + 1, "url": "https://adultmovie.top/watch?id=" + encodeURIComponent(m.id), "name": decH(m.title) })) } };
  const out = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + escH(titleTxt) + '</title><meta name="description" content="' + escH(descTxt.slice(0, 300)) + '"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="rating" content="adult"><meta name="rating" content="RTA-5042-1996-1400-1577-RTA"><link rel="canonical" href="' + escH(canonical) + '">'
    + '<meta property="og:title" content="' + escH(titleTxt) + '"><meta property="og:description" content="' + escH(descTxt.slice(0, 300)) + '"><meta property="og:url" content="' + escH(canonical) + '">' + (items[0] && items[0].thumbnail ? '<meta property="og:image" content="' + escH(selfThumb(items[0].thumbnail)) + '">' : "")
    + '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + '</script>'
    + '<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:system-ui,sans-serif;background:#0f0f0f;color:#eee}header{background:#1a1a1a;padding:12px 16px;border-bottom:2px solid #ff0040}header a{color:#ff315f;font-size:23px;font-weight:800;text-decoration:none}.wrap{max-width:1200px;margin:0 auto;padding:16px}h1{font-size:22px;margin:6px 0 8px}.intro{color:#aaa;font-size:14px;line-height:1.6;margin-bottom:14px}.cats{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.cats a,.pg a,.pg span{color:#ddd;background:#222;border:1px solid #333;border-radius:16px;padding:6px 13px;font-size:13px;text-decoration:none}.cats a.on,.pg a.on{background:#ff0040;border-color:#ff0040;color:#fff}.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}.card{background:#1c1c1c;border-radius:8px;overflow:hidden;color:#eee;text-decoration:none;display:block}.th{aspect-ratio:16/9;background:#333;overflow:hidden}.th img{width:100%;height:100%;object-fit:cover;display:block}.card h2{font-size:14px;font-weight:600;line-height:1.4;padding:8px 10px 2px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.v{font-size:12px;color:#888;padding:0 10px 10px}.pg{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:22px 0}@media(max-width:600px){.grid{grid-template-columns:repeat(2,1fr)}}</style></head><body><script>' + PX_JS + '</script>'
    + '<header><a href="/">AdultMovie.top</a></header><div class="wrap"><h1>' + escH(label) + ' Videos' + (page > 1 ? " - Page " + page : "") + '</h1><p class="intro">' + escH(page > 1 ? descTxt : seoTagText(label, data.total, items, tabs)) + '</p><nav class="cats"><a href="/">All</a>' + cats + '</nav><div class="grid">' + cards + '</div><nav class="pg">' + pager + '</nav></div><!--PARTNERS--></body></html>';
  return new Response(out, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=600" } });
}

async function embedPage(id) {
  let movie = null;
  if (id) { try { const d = await apiJson("/api/movie?id=" + encodeURIComponent(id)); movie = d && d.movie; } catch (e) {} }
  if (!movie) return goHomePage(404);
  const t = decH(movie.title || "Video");
  const src = API_BASE + "/api/stream?id=" + encodeURIComponent(movie.id) + "&quality=hd";
  const out = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escH(t) + ' | AdultMovie</title><link rel="canonical" href="https://adultmovie.top/watch?id=' + encodeURIComponent(movie.id) + '"><style>html,body{margin:0;height:100%;background:#000}video{width:100%;height:100%;object-fit:contain}a{position:fixed;left:8px;bottom:8px;color:#ff315f;font:600 12px system-ui;text-decoration:none}</style></head><body><script>' + PX_JS + '</script><video controls playsinline preload="metadata" poster="' + escH(movie.thumbnail || "") + '" src="' + escH(src) + '"></video><a href="https://adultmovie.top/watch?id=' + encodeURIComponent(movie.id) + '" target="_top">AdultMovie.top</a></body></html>';
  return new Response(out, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

// ═══ Partners (editable from Admin > Partners, saved in KV "partners_links") ═══
const DEFAULT_PARTNERS = [{"name": "PornRanked", "url": "https://pornranked.com"}, {"name": "LindyList", "url": "https://www.lindylist.org"}, {"name": "Love8", "url": "https://love8.me"}, {"name": "PrnSites", "url": "https://prnsites.com"}, {"name": "AdultList", "url": "https://adultlist.net"}, {"name": "18.Network", "url": "https://www.18.network/sites/free-tubes/"}, {"name": "PornFreeSites", "url": "https://www.pornfreesites.com"}, {"name": "The Porn Map", "url": "https://thepornmap.com"}, {"name": "NakedSites", "url": "https://nakedsites.com"}, {"name": "ZoneAdulte", "url": "https://zoneadulte.com"}];
let PARTNERS_CACHE = null, PARTNERS_AT = 0;
async function getPartners(env) {
  if (PARTNERS_CACHE && Date.now() - PARTNERS_AT < 60000) return PARTNERS_CACHE;
  let list = null;
  try { const raw = env && env.MOVIES ? await env.MOVIES.get("partners_links") : null; if (raw) list = JSON.parse(raw); } catch (e) {}
  if (!Array.isArray(list)) list = DEFAULT_PARTNERS;
  PARTNERS_CACHE = list; PARTNERS_AT = Date.now();
  return list;
}
function cleanPartners(arr) {
  return (Array.isArray(arr) ? arr : []).map(x => ({ name: String((x && x.name) || "").trim().slice(0, 60), url: String((x && x.url) || "").trim().slice(0, 300) }))
    .filter(x => x.name && /^https?:\/\/[^\s"'<>]+$/i.test(x.url)).slice(0, 100);
}
function escP(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
const LEGAL_FOOTER = '<div id="legalFooter" style="text-align:center;font-size:12px;color:#888;padding:0 10px 70px;line-height:1.9"><a href="/dmca" style="color:#bbb">DMCA</a> &middot; <a href="/2257" style="color:#bbb">18 U.S.C. 2257</a> &middot; <a href="/privacy" style="color:#bbb">Privacy</a> &middot; <a href="/terms" style="color:#bbb">Terms</a> &middot; <a href="/partners" style="color:#bbb">Partners</a> &middot; 18+ only</div>';
function legalPage(kind) {
  if (kind === "privacy" || kind === "terms") return legalPage2(kind);
  const isD = kind === "dmca";
  const title = isD ? "DMCA Policy" : "18 U.S.C. 2257 Statement";
  const desc = isD ? "How to report copyrighted content on AdultMovie.top and get it removed." : "18 U.S.C. 2257 record-keeping compliance statement for AdultMovie.top.";
  const body = isD
    ? '<p>AdultMovie.top respects the rights of copyright owners. We do not host video files on our servers; videos are embedded or linked from third-party websites.</p><p>If you believe a video listed on AdultMovie.top infringes your copyright, send a notice to <a href="mailto:itsmkn9847@gmail.com">itsmkn9847@gmail.com</a> with:</p><ul><li>The exact AdultMovie.top page URL(s) of the content.</li><li>Proof that you own the copyright or are authorized to act for the owner.</li><li>Your name, email address and a statement that the information is accurate.</li><li>A statement that you have a good-faith belief the use is not authorized.</li></ul><p>Valid requests are reviewed and the listing is removed, usually within 48 hours. You should also contact the original host of the file.</p>'
    : '<p>AdultMovie.top is not a producer (primary or secondary) of any of the visual content shown on this website, as defined in 18 U.S.C. 2257 and 28 C.F.R. 75.</p><p>All videos are embedded or linked from third-party websites. The records required by 18 U.S.C. 2257 for that content are kept by the original producers and hosts of the content.</p><p>All persons appearing in content on this site were 18 years of age or older at the time it was created. AdultMovie.top has zero tolerance for illegal content. To report any content, email <a href="mailto:itsmkn9847@gmail.com">itsmkn9847@gmail.com</a> and it will be removed after review.</p>';
  const page = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + ' | AdultMovie</title><meta name="description" content="' + desc + '"><meta name="robots" content="index,follow"><meta name="rating" content="adult"><meta name="rating" content="RTA-5042-1996-1400-1577-RTA"><link rel="canonical" href="https://adultmovie.top/' + (isD ? "dmca" : "2257") + '"><style>body{background:#0f0f0f;color:#ddd;font-family:Arial,sans-serif;margin:0}header{padding:14px 18px;background:#181818}header a{color:#ff0040;font-weight:700;text-decoration:none;font-size:20px}.wrap{max-width:800px;margin:0 auto;padding:20px;line-height:1.6}a{color:#4fc3f7}</style></head><body><header><a href="/">AdultMovie.top</a></header><div class="wrap"><h1>' + title + '</h1>' + body + '<p><a href="/">Back to home</a></p></div>' + LEGAL_FOOTER + '</body></html>';
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
function legalPage2(kind) {
  const isP = kind === "privacy";
  const title = isP ? "Privacy Policy" : "Terms of Use";
  const desc = isP ? "How AdultMovie.top handles visitor data, cookies and third-party ads." : "Terms of use for AdultMovie.top, a free adult video site for adults 18+ only.";
  const mail = '<a href="mailto:itsmkn9847@gmail.com">itsmkn9847@gmail.com</a>';
  const body = isP
    ? '<p>Last updated: December 22, 2026.</p><p>AdultMovie.top does not require registration and does not ask visitors for names, emails or payment details.</p><h2>Data we collect</h2><p>Like most websites, our hosting provider (Cloudflare) and server may log basic technical data such as IP address, browser type, pages visited and time of visit. This is used only to run, secure and improve the site and to count video views.</p><h2>Cookies and local storage</h2><p>The site stores small settings in your browser (for example video quality and age confirmation). Third-party advertising partners shown on the site may set their own cookies under their own privacy policies.</p><h2>Third-party content</h2><p>Videos and thumbnails are embedded or linked from third-party websites. When they load, those sites may receive your IP address and browser data.</p><h2>Children</h2><p>This site is for adults 18+ only. We do not knowingly collect any data from minors.</p><h2>Contact</h2><p>For privacy questions or removal requests, email ' + mail + '.</p>'
    : '<p>Last updated: December 22, 2026.</p><h2>Adults only</h2><p>AdultMovie.top contains sexually explicit material. You may use this site only if you are at least 18 years old (or the age of majority where you live) and viewing such material is legal where you are.</p><h2>Content</h2><p>AdultMovie.top does not produce or host the videos. All videos are embedded or linked from third-party websites, and all performers were 18 or older at the time of production (see our <a href="/2257">2257 statement</a>).</p><h2>Acceptable use</h2><p>Do not copy, scrape or misuse the site, and do not use it for any illegal purpose. We may remove content or block access at any time.</p><h2>Copyright</h2><p>Copyright owners can request removal through our <a href="/dmca">DMCA policy</a>.</p><h2>No warranty</h2><p>The site is provided as is, without warranties. We are not responsible for third-party sites, ads or content linked from AdultMovie.top.</p><h2>Contact</h2><p>Questions: ' + mail + '.</p>';
  const page = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + ' | AdultMovie</title><meta name="description" content="' + desc + '"><meta name="robots" content="index,follow"><meta name="rating" content="adult"><meta name="rating" content="RTA-5042-1996-1400-1577-RTA"><link rel="canonical" href="https://adultmovie.top/' + kind + '"><style>body{background:#0f0f0f;color:#ddd;font-family:Arial,sans-serif;margin:0}header{padding:14px 18px;background:#181818}header a{color:#ff0040;font-weight:700;text-decoration:none;font-size:20px}.wrap{max-width:800px;margin:0 auto;padding:20px;line-height:1.6}h2{font-size:17px;margin:18px 0 6px}a{color:#4fc3f7}</style></head><body><header><a href="/">AdultMovie.top</a></header><div class="wrap"><h1>' + title + '</h1>' + body + '<p><a href="/">Back to home</a></p></div>' + LEGAL_FOOTER + '</body></html>';
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
const AM_ADS_HTML = "<script>(function(){try{if(localStorage.getItem(\"admin_token\"))return}catch(e){}\nif(window.__amAds)return;window.__amAds=1;\nfunction W(){return window.innerWidth||document.documentElement.clientWidth||360}\nfunction $(s){return document.querySelector(s)}\nfunction frame(key,box){var f=document.createElement(\"iframe\");f.title=\"ad\";f.scrolling=\"no\";f.setAttribute(\"frameborder\",\"0\");f.style.cssText=\"border:0;display:block;width:100%;height:0;overflow:hidden;background:transparent\";f.src=\"/adslot?k=\"+key;var n=0;function fit(){try{var d=f.contentDocument;if(d&&d.body){var h=Math.max(d.body.scrollHeight,d.documentElement.scrollHeight);if(h>5){f.style.height=Math.min(h,700)+\"px\";if(box)box.style.margin=\"14px auto\"}}}catch(e){}if(++n<25)setTimeout(fit,1000)}f.onload=function(){setTimeout(fit,400)};return f}\nvar IO=(\"IntersectionObserver\" in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){IO.unobserve(e.target);fill(e.target)}})},{rootMargin:\"300px 0px\"}):null;\nfunction fill(box){if(box.__done)return;box.__done=1;box.appendChild(frame(box.__k,box))}\nfunction has(X,k){return !!(X[k]&&String(X[k]).trim())}\nfunction key(X,k){if(has(X,k))return k;if(W()<760)return has(X,k+\"_m\")?k+\"_m\":\"\";return has(X,k+\"_d\")?k+\"_d\":(has(X,k+\"_m\")?k+\"_m\":\"\")}\nfunction slot(X,k,ref,where){var kk=key(X,k);if(!kk||!ref||!ref.parentNode)return;var d=document.createElement(\"div\");d.className=\"am-slot\";d.style.cssText=\"margin:0 auto;text-align:center;max-width:100%;overflow:hidden\";d.__k=kk;ref.parentNode.insertBefore(d,where===\"before\"?ref:ref.nextSibling);if(IO)IO.observe(d);else fill(d)}\nfunction sides(X){if(W()<1420)return;[[\"left\",\"side_l\"],[\"right\",\"side_r\"]].forEach(function(x){if(!has(X,x[1]))return;var d=document.createElement(\"div\");d.className=\"am-side\";d.style.cssText=\"position:fixed;top:50%;\"+x[0]+\":8px;transform:translateY(-50%);width:160px;z-index:50\";d.appendChild(frame(x[1]));document.body.appendChild(d)})}\nfunction sticky(X){try{if(sessionStorage.getItem(\"am_sticky_off\"))return}catch(e){}var kk=key(X,\"sticky\");if(!kk)return;var d=document.createElement(\"div\");d.id=\"amSticky\";d.style.cssText=\"position:fixed;left:0;right:0;bottom:0;z-index:9990;background:rgba(15,15,15,.96);border-top:1px solid #222;padding:3px 0;visibility:hidden\";var b=document.createElement(\"button\");b.type=\"button\";b.setAttribute(\"aria-label\",\"Close ad\");b.textContent=\"\\u2715\";b.style.cssText=\"position:absolute;right:6px;top:-24px;width:24px;height:24px;border:0;border-radius:4px 4px 0 0;background:#222;color:#fff;font-size:13px;line-height:24px;cursor:pointer;padding:0\";var off=0;b.onclick=function(){off=1;d.remove();document.body.style.paddingBottom=\"\";try{sessionStorage.setItem(\"am_sticky_off\",\"1\")}catch(e){}};var f=frame(kk);d.appendChild(b);d.appendChild(f);document.body.appendChild(d);var t=setInterval(function(){if(off){clearInterval(t);return}if(parseInt(f.style.height)>5){d.style.visibility=\"visible\";document.body.style.paddingBottom=(d.offsetHeight+6)+\"px\"}},1000)}\nfunction place(X){\nif($(\"#homeTabs\")&&$(\"#grid\")){slot(X,\"top\",$(\"#homeTabs\"),\"before\");slot(X,\"mid\",$(\"#grid\"),\"after\");slot(X,\"wide\",$(\"#pager\"),\"after\");slot(X,\"native\",$(\"#pager\"),\"after\")}\nelse if($(\"#playerWrap\")){slot(X,\"top\",$(\"#playerWrap\"),\"after\");slot(X,\"mid\",$(\".section-title\"),\"before\");slot(X,\"native\",$(\"#relatedGrid\"),\"after\");slot(X,\"rel\",$(\"#relatedGrid\"),\"after\");slot(X,\"wide\",$(\"#watchFooterAd\"),\"before\")}\nelse if($(\".wrap .grid\")){slot(X,\"top\",$(\"nav.cats\")||$(\".wrap h1\"),\"after\");slot(X,\"mid\",$(\".wrap .grid\"),\"after\");slot(X,\"wide\",$(\"nav.pg\"),\"after\");slot(X,\"native\",$(\"nav.pg\"),\"after\")}\nsides(X);setTimeout(function(){sticky(X)},2500)}\nfunction run(){fetch(\"https://cc.rexo.top/api/ads\").catch(function(){return fetch(\"/api/ads\")}).then(function(r){return r.json()}).then(function(d){var X=(d&&d.x)||{};try{localStorage.setItem(\"am_x\",JSON.stringify(X))}catch(e){return}if(Object.keys(X).length)place(X)}).catch(function(){})}\nif(document.readyState===\"complete\")setTimeout(run,300);else window.addEventListener(\"load\",function(){setTimeout(run,300)})})();</script>";
function partnersFooterHtml(list) {
  if (!list.length) return LEGAL_FOOTER;
  const links = list.map(x => '<a href="' + escP(x.url) + '" target="_blank" style="color:#bbb">' + escP(x.name) + '</a>').join(" &middot; ");
  return '<div id="partnersFooter" style="text-align:center;font-size:12px;color:#888;padding:18px 10px 70px;line-height:1.9">Partners: ' + links + ' &middot; <a href="/partners" style="color:#bbb">All partners</a></div>' + LEGAL_FOOTER;
}
async function withPartners(resp, env) {
  try {
    const ct = resp.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return resp;
    const t = await resp.text();
    const h = new Headers(resp.headers);
    if (!t.includes("<!--PARTNERS-->") && !t.includes("<!--PARTNERS_LIST-->")) return new Response(t, { status: resp.status, headers: h });
    const list = await getPartners(env);
    const items = list.map(x => '<li><a href="' + escP(x.url) + '" target="_blank">' + escP(x.name) + '</a></li>').join("");
    const out = t.replace("<!--PARTNERS-->", partnersFooterHtml(list) + AM_ADS_HTML).replace("<!--PARTNERS_LIST-->", items || "<li>No partners yet.</li>");
    return new Response(out, { status: resp.status, headers: h });
  } catch (e) { return resp; }
}
async function partnersApi(request, env) {
  const cors = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };
  if (request.method === "GET") return new Response(JSON.stringify({ partners: await getPartners(env) }), { headers: Object.assign({}, cors, { "Cache-Control": request.headers.get("X-Admin-Password") ? "no-store" : "public, max-age=300" }) });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });
  const pwd = request.headers.get("X-Admin-Password") || "";
  let ok = false;
  try { const r = await fetch(API_BASE + "/api/check-auth", { headers: { "X-Admin-Password": pwd } }); ok = r.ok; } catch (e) {}
  if (!pwd || !ok) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });
  if (!env || !env.MOVIES) return new Response(JSON.stringify({ error: "KV not bound" }), { status: 500, headers: cors });
  let b = {};
  try { b = await request.json(); } catch (e) { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: cors }); }
  const list = cleanPartners(b.partners);
  await env.MOVIES.put("partners_links", JSON.stringify(list));
  PARTNERS_CACHE = list; PARTNERS_AT = Date.now();
  return new Response(JSON.stringify({ success: true, partners: list }), { headers: cors });
}
function partnersPage() {
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Partners | AdultMovie</title><meta name="description" content="Partner sites and adult directories that list AdultMovie.top."><meta name="robots" content="index,follow"><link rel="canonical" href="https://adultmovie.top/partners"><style>body{background:#0f0f0f;color:#ddd;font-family:Arial,sans-serif;margin:0}header{padding:14px 18px;background:#181818}header a{color:#ff0040;font-weight:700;text-decoration:none;font-size:20px}.wrap{max-width:800px;margin:0 auto;padding:20px}a{color:#4fc3f7}li{margin:8px 0}</style></head><body><header><a href="/">AdultMovie.top</a></header><div class="wrap"><h1>Our Partners</h1><p>Trusted adult directories and partner sites.</p><ul><!--PARTNERS_LIST--></ul><p><a href="/">&larr; Back to videos</a></p></div>' + LEGAL_FOOTER + '</body></html>';
}
