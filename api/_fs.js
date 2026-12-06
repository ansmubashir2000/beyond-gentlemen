// Tiny Firestore REST helpers (public read, same rules as the website itself)
const PROJECT = "beyond-gentlemen";
const KEY = "AIzaSyChfKy5pwTQxzyUNniwcdowt9kybHNO5E";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

function decode(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decode);
  if ("mapValue" in v) return decodeFields(v.mapValue.fields || {});
  return null;
}
function decodeFields(f) {
  const o = {};
  for (const k of Object.keys(f)) o[k] = decode(f[k]);
  return o;
}
async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("firestore " + r.status);
  return r.json();
}
async function getProduct(id) {
  const d = await getJson(`${BASE}/products/${encodeURIComponent(id)}?key=${KEY}`);
  return { id, ...decodeFields(d.fields || {}) };
}
async function listProducts() {
  const out = [];
  let token = "";
  for (let i = 0; i < 10; i++) {
    const d = await getJson(`${BASE}/products?pageSize=300&key=${KEY}${token ? "&pageToken=" + encodeURIComponent(token) : ""}`);
    for (const doc of d.documents || []) {
      out.push({ id: doc.name.split("/").pop(), updated: doc.updateTime, ...decodeFields(doc.fields || {}) });
    }
    if (!d.nextPageToken) break;
    token = d.nextPageToken;
  }
  return out;
}
async function getSite() {
  try {
    const d = await getJson(`${BASE}/settings/storefront?key=${KEY}`);
    return decodeFields(d.fields || {});
  } catch { return {}; }
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
module.exports = { getProduct, listProducts, getSite, decode, decodeFields, esc };
