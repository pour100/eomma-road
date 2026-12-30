// 결제 판매처 설정을 환경 변수에서 읽음.
//  Polar(시험 모드 기본):  POLAR_ORG_ID, POLAR_CHECKOUT_URL, POLAR_SERVER=sandbox|production (기본 sandbox)
//  Gumroad(실제 판매용 대안): GUMROAD_PRODUCT_ID, GUMROAD_BUY_URL
//  공통: PRICE_LABEL(잠금 화면 가격 글자, 기본 "1달러"), PREVIEW_TEST_KEY
module.exports = function payConfig() {
  const env = (k) => (process.env[k] || "").trim();
  const https = (u) => (/^https:\/\//.test(u) ? u : "");
  const preview = process.env.VERCEL_ENV !== "production";
  let provider = "", buyUrl = "";
  if (env("POLAR_ORG_ID")) { provider = "polar"; buyUrl = https(env("POLAR_CHECKOUT_URL")); }
  else if (env("GUMROAD_PRODUCT_ID")) { provider = "gumroad"; buyUrl = https(env("GUMROAD_BUY_URL")); }
  const polarApi = env("POLAR_SERVER") === "production" ? "https://api.polar.sh" : "https://sandbox-api.polar.sh";
  return {
    preview, provider, buyUrl, polarApi,
    testMode: provider === "polar" && polarApi.includes("sandbox"),
    on: !!provider || preview,
    price: env("PRICE_LABEL") || "1달러",
    testKey: env("PREVIEW_TEST_KEY") || "TEST-EOMMA-2026",
    env,
  };
};
