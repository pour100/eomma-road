// 라이선스 키 확인.
//  Polar: POST {sandbox-api|api}.polar.sh/v1/customer-portal/license-keys/validate (공개 엔드포인트, 비밀값 필요 없음)
//  Gumroad: POST https://api.gumroad.com/v2/licenses/verify
const payConfig = require("./_pay.js");
const send = (res, code, o) => res.status(code).json(o);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return send(res, 405, { ok: false, reason: "bad_request" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const key = String((body && body.key) || "").trim().slice(0, 100);
  if (key.length < 4) return send(res, 400, { ok: false, reason: "bad_request" });

  const c = payConfig();
  if (c.preview && key.toUpperCase() === c.testKey.toUpperCase()) return send(res, 200, { ok: true, test: true });
  if (!c.provider) return send(res, 200, { ok: false, reason: "not_ready" });

  try {
    if (c.provider === "polar") {
      const r = await fetch(c.polarApi + "/v1/customer-portal/license-keys/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, organization_id: c.env("POLAR_ORG_ID"), increment_usage: 1 }),
      });
      if (r.status === 404 || r.status === 422) return send(res, 200, { ok: false, reason: "not_found" });
      if (r.status === 400) return send(res, 200, { ok: false, reason: "too_many" });
      const v = await r.json().catch(() => ({}));
      if (r.ok && v && v.status === "granted") return send(res, 200, { ok: true, test: c.testMode });
      return send(res, 200, { ok: false, reason: "error" });
    }
    // gumroad
    // GUMROAD_PRODUCT_ID에 쉼표로 여러 개를 넣으면 차례로 확인
    const maxUses = parseInt(c.env("GUMROAD_MAX_USES") || "5", 10) || 5;
    const ids = c.env("GUMROAD_PRODUCT_ID").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
    let v = null;
    for (const id of ids) {
      const r = await fetch("https://api.gumroad.com/v2/licenses/verify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ product_id: id, license_key: key, increment_uses_count: "true" }),
      });
      const j = await r.json().catch(() => ({}));
      if (j && j.success) { v = j; break; }
    }
    if (!v) return send(res, 200, { ok: false, reason: "not_found" });
    const p = v.purchase || {};
    if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won)) return send(res, 200, { ok: false, reason: "refunded" });
    if ((v.uses || 0) > maxUses) return send(res, 200, { ok: false, reason: "too_many" });
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 200, { ok: false, reason: "error" });
  }
};
