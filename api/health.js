// Vercel 서버리스 함수: GET /api/health
export default function handler(_req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ status: "ok", commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "local" });
}
