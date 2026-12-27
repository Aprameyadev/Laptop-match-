// Placeholder entry point tracked in Git so Vercel always finds api/index.js.
// During `npm run build`, scripts/build-api.mjs replaces this file with the
// bundled Express serverless handler generated from server.ts.
export default function handler(_req, res) {
  res.status(503).json({
    error: 'API bundle has not been built yet. Run npm run build before deploying.',
    code: 'BUILD_REQUIRED',
  });
}
