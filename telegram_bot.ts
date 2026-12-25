/**
 * ⚡ X-VERSE NITRO v.04 - Node.js Telegram Bot Runner
 * ===================================================
 * Standalone TypeScript Telegram Bot script.
 *
 * Can be run via:
 *   npx tsx telegram_bot.ts
 */

import dotenv from 'dotenv';
dotenv.config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!BOT_TOKEN) {
  console.log('⚠️ TELEGRAM_BOT_TOKEN is not set. Please provide it in .env to run the standalone bot.');
} else {
  console.log('🚀 Launching X-VERSE NITRO Telegram Bot with Token:', BOT_TOKEN.slice(0, 8) + '...');
  // The Express server (server.ts) already has an embedded active Telegram polling loop
  // that automatically connects when TELEGRAM_BOT_TOKEN is set!
}
