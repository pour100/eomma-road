// 게임이 시작할 때 읽는 결제 설정.
// GUMROAD_PRODUCT_ID가 비어 있으면 운영판은 잠그지 않음(지금처럼 전부 무료).
// 미리보기(Preview) 배포에서는 상품이 없어도 잠금 화면을 볼 수 있게 켬.
module.exports = (req, res) => {
  const product = (process.env.GUMROAD_PRODUCT_ID || "").trim();
  const preview = process.env.VERCEL_ENV !== "production";
  const buyUrl = (process.env.GUMROAD_BUY_URL || "").trim();
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    on: !!product || preview,
    buyUrl: /^https:\/\//.test(buyUrl) ? buyUrl : "",
  });
};
