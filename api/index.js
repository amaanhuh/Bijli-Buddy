import { createApp } from '../backend/app.js';
import { openDb } from '../backend/db.js';
// Explicit static import so Vercel's bundler always includes the schedule module.
import '../backend/schedule/index.js';

async function loadGemini() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const callsPerMinute = Number(process.env.GEMINI_CALLS_PER_MINUTE);
  const { createGemini } = await import('../backend/bill-photo/gemini.js');
  return createGemini({
    apiKey,
    ...(Number.isInteger(callsPerMinute) && callsPerMinute > 0 && { callsPerMinute }),
  });
}

const appPromise = (async () => {
  const db = openDb(':memory:');
  const gemini = await loadGemini();
  return createApp({ db, gemini, behindProxy: true });
})();

export default async function handler(req, res) {
  const app = await appPromise;
  return app(req, res);
}
