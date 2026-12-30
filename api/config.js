// 게임이 시작할 때 읽는 결제 설정.
// 판매처 환경 변수가 없으면 운영판은 잠그지 않음(지금처럼 전부 무료).
// 미리보기(Preview) 배포에서는 판매처가 없어도 잠금 화면을 볼 수 있게 켬.
const payConfig = require("./_pay.js");
module.exports = (req, res) => {
  const c = payConfig();
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ on: c.on, buyUrl: c.buyUrl, price: c.price, test: c.testMode });
};
