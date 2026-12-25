# ⚡ X-VERSE NITRO v.04 — Pokémon GO Showcase & Marketplace Studio

Official production-ready full-stack application and standalone Telegram Bot for Pokémon GO trainers, sellers, and marketplace dealers.

Turn raw Pokémon GO screenshots into lossless Ultra-HD Collages, verified marketplace descriptions (with 0 asterisks), key-based duration subscriptions, and live latency diagnostics.

---

## 🚀 Key Features

1. **⚡ Real Latency Diagnostics (`/ping`)**
   - Live millisecond response time benchmark
   - AI Engine, Image Engine, and Database health checks
   - Dynamic performance rating (Excellent <100ms, Good ≤250ms, Moderate ≤500ms, Slow)
   - Process uptime monitor

2. **🖼️ Smart Grid Lossless HD Collage Generator (`/collage`)**
   - High-DPI layout engine with customizable border styles (off, 1px, 2px, 3px, 20px)
   - **Optimized 17-Screenshot & Batch Balance**: Mathematically balanced rows (e.g. 17 screenshots mapped into a perfectly centered 5-4-4-4 symmetrical layout with zero blank voids or height distortion)
   - Custom channel and trainer watermark embedding
   - Lossless downsampling and compression preservation

3. **📝 Verified Zero-Asterisk AI Sales Descriptions (`/desc`)**
   - Built for Discord, G2G, Eldorado, PlayerAuctions, eBay, and Facebook
   - 4,000+ CP powerhouse highlight section
   - Strict zero-asterisk formatting for clean copy-pasting

4. **🎁 Complete 5-Step Showcase Pipeline (`/showcase`)**
   - Step 1: Vision OCR & Screenshot Auditing
   - Step 2: Lossless Smart-Grid Collage Assembly
   - Step 3: Verified Markdown & Plaintext Generation
   - Step 4: Watermark & Branding Injection
   - Step 5: Instant Delivery with Action Buttons

5. **🔑 Crash-Proof Key Activation & VPS Persistence Engine (`/activate` & `/genkey`)**
   - **Zero Key Revocation on VPS Restart**: Built-in SQLite WAL mode ACID database + atomic JSON backups guarantees keys and user access persist seamlessly across hoster restarts, reboots, and sudden container reloads
   - **Self-Healing Key Reconciliation**: Automatic verification restores active user access from database records if user cache is refreshed
   - **Key Re-verification**: Users can re-check their active key code anytime without receiving "already used" errors
   - Key-based duration passes (10 Days, 20 Days, 30 Days, or Custom)
   - Master Admin generation and revocation audit center

---

## 🛠️ Setup & Running

### Option 1: Full-Stack Web App & Simulator (Node.js + TypeScript)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your GEMINI_API_KEY and TELEGRAM_BOT_TOKEN

# 3. Start development server
npm run dev
# Opens at http://localhost:3000
```

### Option 2: Standalone Python Telegram Bot (`telegram_bot.py`)

```bash
# 1. Install Python requirements
pip install python-telegram-bot pillow google-genai aiohttp

# 2. Set environment variables
export TELEGRAM_BOT_TOKEN="your_bot_token_from_botfather"
export GEMINI_API_KEY="your_gemini_api_key"
export ADMIN_USER_IDS="123456789,987654321"

# 3. Launch Bot
python3 telegram_bot.py
```

---

## 📱 Bot Commands

| Command | Description |
|---|---|
| `/start` | Open interactive main menu and feature drawer |
| `/ping` | Real response latency & system diagnostic check |
| `/desc` | Generate verified marketplace sales description |
| `/collage` | Generate Ultra-HD lossless smart collage |
| `/showcase` | Run complete 5-step combo showcase |
| `/preview` | Preview formatting styles across platforms |
| `/settings` | Customize default border, watermark, and marketplace |
| `/border` | Set collage border thickness |
| `/audit` | Audit Pokémon GO account & IV strengths |
| `/estimate` | Estimate account marketplace valuation |
| `/setwatermark` | Save custom channel/store watermark |
| `/account` | View profile, active key duration, and remaining days |
| `/activate <KEY>`| Activate a duration subscription key |
| `/genkey` | *Admin only:* Generate duration passes (10d, 20d, 30d, custom) |
| `/keys` | *Admin only:* View and audit all generated keys |
| `/help` | Complete user guide and screenshot instructions |

---

© 2026 X-VERSE NITRO. Built for Pokémon GO sellers & showcase creators.
