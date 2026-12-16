export default function handler(_req: any, res: any) {
  const apiKey = process.env.GEMINI_API_KEY;
  const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
  return res.status(200).json({
    ok: true,
    aiConfigured,
    researchSearchAvailable: true,
    timestamp: new Date().toISOString(),
  });
}
