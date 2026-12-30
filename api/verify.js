// 라이선스 키 확인. Gumroad 공식 API: POST https://api.gumroad.com/v2/licenses/verify
// 환경 변수
//   GUMROAD_PRODUCT_ID : Gumroad 상품의 product_id (상품 편집 > Content > License key 칸에 보임)
//   GUMROAD_MAX_USES   : 키 하나로 열 수 있는 횟수(기기 수). 기본 5
//   PREVIEW_TEST_KEY   : 미리보기 배포에서만 통하는 시험용 키. 기본 TEST-EOMMA-2026
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, reason: "bad_request" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const key = String((body && body.key) || "").trim().slice(0, 100);
  if (key.length < 4) return res.status(400).json({ ok: false, reason: "bad_request" });

  const preview = process.env.VERCEL_ENV !== "production";
  const testKey = (process.env.PREVIEW_TEST_KEY || "TEST-EOMMA-2026").trim();
  if (preview && key.toUpperCase() === testKey.toUpperCase()) return res.status(200).json({ ok: true, test: true });

  const product = (process.env.GUMROAD_PRODUCT_ID || "").trim();
  if (!product) return res.status(200).json({ ok: false, reason: "not_ready" });
  const maxUses = parseInt(process.env.GUMROAD_MAX_USES || "5", 10) || 5;

  try {
    const r = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ product_id: product, license_key: key, increment_uses_count: "true" }),
    });
    const v = await r.json().catch(() => ({}));
    if (!v || !v.success) return res.status(200).json({ ok: false, reason: "not_found" });
    const p = v.purchase || {};
    if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won)) return res.status(200).json({ ok: false, reason: "refunded" });
    if ((v.uses || 0) > maxUses) return res.status(200).json({ ok: false, reason: "too_many" });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: false, reason: "error" });
  }
};
