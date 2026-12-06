// Serves the normal home page, but with product-specific title / description / share image / structured data
// so Google, WhatsApp and Instagram previews show the right product. If anything fails, the plain page is served.
const { getProduct, esc } = require("./_fs");

const ORIGIN = "https://beyondgentlemen.vercel.app";

function cloud(url, w, fmt) {
  const m = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/.exec(url || "");
  if (!m) return url || "";
  const rest = m[2].replace(/^((?:[a-z]{1,3}_[^/,]+,?)+\/)+/, "");
  return `${m[1]}${fmt || "f_auto"},q_auto,c_limit,w_${w}/${rest}`;
}

module.exports = async (req, res) => {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "beyondgentlemen.vercel.app";
  const proto = req.headers["x-forwarded-proto"] || "https";
  let html = "";
  try {
    const r = await fetch(`${proto}://${host}/index.html`);
    html = await r.text();
  } catch {}
  if (!html) { res.statusCode = 502; return res.end("Temporarily unavailable"); }

  try {
    const id = String((req.query && req.query.product) || "").slice(0, 80);
    if (!id || /[\/\s]/.test(id)) throw new Error("bad id");
    const p = await getProduct(id);
    if (!p.name) throw new Error("no product");

    const images = (Array.isArray(p.images) && p.images.length ? p.images : p.imageUrl ? [p.imageUrl] : []).filter(Boolean);
    const price = Number(p.price || 0);
    const title = `${p.name} | BGM Beyond Gentlemen`;
    const desc = String(p.description || `${p.name} — ${p.category || "Accessories"} by BGM Beyond Gentlemen`).replace(/\s+/g, " ").slice(0, 155);
    const url = `${ORIGIN}/?product=${encodeURIComponent(id)}`;
    const og = images[0] ? cloud(images[0], 1200, "f_jpg") : "";
    const ld = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      image: images.map((u) => cloud(u, 1000)),
      description: p.description || p.name,
      category: p.category,
      brand: { "@type": "Brand", name: "BGM" },
      offers: {
        "@type": "Offer",
        priceCurrency: "PKR",
        price: String(price),
        url,
        itemCondition: "https://schema.org/NewCondition",
        availability: p.stockStatus === "Out of Stock" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock"
      }
    };
    const setMeta = (h, attr, name, val) =>
      h.replace(new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`, "i"), (_, a, b) => a + esc(val) + b);

    html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${esc(title)}</title>`);
    html = setMeta(html, "name", "description", desc);
    html = setMeta(html, "property", "og:title", title);
    html = setMeta(html, "property", "og:description", desc);
    html = setMeta(html, "name", "twitter:title", title);
    html = setMeta(html, "name", "twitter:description", desc);
    if (og) {
      html = setMeta(html, "property", "og:image", og);
      html = setMeta(html, "name", "twitter:image", og);
    }
    html = html.replace(/<link\s+rel="canonical"[^>]*>/i, "");
    html = html.replace("</head>", () => `<link rel="canonical" href="${esc(url)}" /></head>`);
    const json = JSON.stringify(ld).replace(/</g, "\\u003c");
    html = html.replace("</head>", () => `<script type="application/ld+json" id="productJsonLd">${json}</script></head>`);
  } catch {
    /* fall through with plain page */
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  res.statusCode = 200;
  res.end(html);
};
