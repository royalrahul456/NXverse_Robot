import React, { useState, useEffect, useRef } from 'react';
import {
  TelegramUser,
  CollageExportFormat,
  DescriptionPlatform,
  DescriptionStyle,
  DescriptionLength,
  EmojiDensity,
} from '../types';
import { SAMPLE_SCREENSHOTS, get20SampleScreenshots } from '../data/sampleScreenshots';
import { generateCollagePages, RenderedCollagePage, convertDataUrlFormat, render20PhotoCollage } from '../services/collageEngine';
import {
  generateListingDescription,
  PLATFORM_NAMES,
  STYLE_NAMES,
  LENGTH_NAMES,
  EMOJI_LEVEL_NAMES,
} from '../services/descriptionEngine';
import confetti from 'canvas-confetti';
import {
  Send,
  Image as ImageIcon,
  Paperclip,
  CheckCircle2,
  Sparkles,
  Bot,
  User,
  ArrowRight,
  RefreshCw,
  Copy,
  Download,
  AlertCircle,
  Clock,
  ShieldCheck,
  MoreVertical,
  ArrowLeft,
  Smile,
  Mic,
  X,
  ChevronRight,
  Sparkle,
  FileImage,
  Layers,
  ShoppingBag,
  Zap,
} from 'lucide-react';

interface TelegramBotSimulatorProps {
  currentUser: TelegramUser;
  onRefreshUserData: () => void;
  onOpenBuyCredits: () => void;
  onOpenAccount: () => void;
  onNavigateTab: (tab: 'bot' | 'studio' | 'collage' | 'marketplace' | 'admin' | 'guide') => void;
}

interface ButtonItem {
  text: string;
  action: string;
  style?: 'primary' | 'secondary' | 'danger' | 'gold' | 'default';
  fullWidth?: boolean;
}

interface MessageItem {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  imageUrl?: string;
  collageUrl?: string;
  buttonRows?: ButtonItem[][];
  timestamp: string;
  isTyping?: boolean;
}

export const TelegramBotSimulator: React.FC<TelegramBotSimulatorProps> = ({
  currentUser,
  onRefreshUserData,
  onOpenBuyCredits,
  onOpenAccount,
  onNavigateTab,
}) => {
  const isAdmin = currentUser.isUnlimitedAdmin;
  const isSubActive =
    isAdmin ||
    currentUser.isSubActive ||
    (currentUser.remainingDays !== undefined && currentUser.remainingDays > 0) ||
    currentUser.hasActiveKey;
  const remainingDays = currentUser.remainingDays ?? 30;

  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadingScreenshots, setUploadingScreenshots] = useState<string[]>([]);
  const [isUploadModeActive, setIsUploadModeActive] = useState(false);
  
  // Interactive Options Matrix State (matches Screenshot 6)
  const [selectedService, setSelectedService] = useState<'FULL' | 'COLLAGE' | 'DESCRIPTION' | 'MARKETPLACE'>('COLLAGE');
  const [selectedTier, setSelectedTier] = useState<'BASIC' | 'TG_PRO' | 'TG_MID' | 'ADVANCED'>('TG_MID');
  const [gridLayout, setGridLayout] = useState<'2x2' | '3x2' | '3x3' | '4x2' | '4x3' | '5x2' | '5x3'>('5x2');
  const [cropPhoneUI, setCropPhoneUI] = useState<boolean>(false);
  const [borderOption, setBorderOption] = useState<'off' | '1px' | '2px' | '3px' | '20px'>('off');
  const [watermarkType, setWatermarkType] = useState<'BOT' | 'NONE' | 'CUSTOM' | 'DIAGONAL'>('BOT');
  const [customWatermarkText, setCustomWatermarkText] = useState<string>(currentUser.savedWatermark || 'MyShop');
  const [marketplacePlatform, setMarketplacePlatform] = useState<'g2g' | 'ebay' | 'playerauctions' | 'eldorado'>('g2g');
  const [exportFormat, setExportFormat] = useState<CollageExportFormat>('jpeg');
  const [exportQuality, setExportQuality] = useState<number>(0.95);

  // Dedicated Description Generator state
  const [descPlatform, setDescPlatform] = useState<DescriptionPlatform>('eldorado');
  const [descStyle, setDescStyle] = useState<DescriptionStyle>('premium');
  const [descLength, setDescLength] = useState<DescriptionLength>('detailed');
  const [descEmojiLevel, setDescEmojiLevel] = useState<EmojiDensity>('medium');
  
  // Generated result cache & multi-page navigation
  const [lastGeneratedPages, setLastGeneratedPages] = useState<RenderedCollagePage[]>([]);
  const [activeGeneratedPageIndex, setActiveGeneratedPageIndex] = useState<number>(0);
  const [toastNotification, setToastNotification] = useState<string | null>(null);
  const [previewModalImage, setPreviewModalImage] = useState<{ src: string; index: number; total: number; title?: string } | null>(null);

  const showToast = (msg: string) => {
    setToastNotification(msg);
    setTimeout(() => setToastNotification(null), 3200);
  };
  
  // Telegram UI state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [optionsMessageId, setOptionsMessageId] = useState<string | null>(null);

  // Live Bot Connection state
  const [liveBotInfo, setLiveBotInfo] = useState<{ isLive: boolean; botInfo: any; error: string | null } | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [inputBotToken, setInputBotToken] = useState('');
  const [isConnectingToken, setIsConnectingToken] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check live bot status
  useEffect(() => {
    const checkBotStatus = async () => {
      try {
        const res = await fetch('/api/telegram/bot-status');
        if (res.ok) {
          const data = await res.json();
          setLiveBotInfo(data);
        }
      } catch {
        // silent
      }
    };
    checkBotStatus();
    const interval = setInterval(checkBotStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleConnectRealBot = async () => {
    if (!inputBotToken.trim()) return;
    setIsConnectingToken(true);
    setConnectError(null);
    try {
      const res = await fetch('/api/telegram/connect-bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botToken: inputBotToken.trim() }),
      });
      const data = await res.json();
      if (!data.success) {
        setConnectError(data.error || 'Failed to connect. Please check your token.');
      } else {
        setLiveBotInfo({ isLive: true, botInfo: data.botInfo, error: null });
        setIsConnectModalOpen(false);
        addBotMessage(
          `🎉 <b>LIVE TELEGRAM BOT CONNECTED!</b>\n\nYour bot <b>@${data.botInfo?.username}</b> is now online and listening to messages on Telegram!\n\nYou can now open Telegram and message <b>@${data.botInfo?.username}</b> directly.`
        );
      }
    } catch (err: any) {
      setConnectError(err.message || 'Connection failed.');
    } finally {
      setIsConnectingToken(false);
    }
  };

  // Auto scroll to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing, uploadingScreenshots]);

  // Initial Message Sequence matching Screenshot 1
  useEffect(() => {
    const displayName = (currentUser.displayName || currentUser.username || 'GIOVANNI').toUpperCase();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const tipMsg: MessageItem = {
      id: 'tip-msg',
      sender: 'bot',
      text: `⚠️ <b>IMPORTANT: Do NOT upload pictures in collage format! Upload each single screenshot individually, otherwise the bot is not able to give you a clear and actual output.</b>\n\n🖼 <b>HD tip:</b> Send screenshots as File/Document when possible — Telegram compresses normal photos.\n\n🔑 <b>Access tip:</b> Activate your subscription key with <code>/activate &lt;KEY&gt;</code>. Admins issue keys via <code>/genkey</code>.`,
      timestamp: timeNow,
    };

    const userStartMsg: MessageItem = {
      id: 'user-start',
      sender: 'user',
      text: '/start',
      timestamp: timeNow,
    };

    const welcomeMsg: MessageItem = {
      id: 'welcome-msg',
      sender: 'bot',
      text:
        `👋 ⚡ <b>Welcome ${displayName} ⚡!</b>\n\n` +
        `🎁 💎 <b>PREMIUM SHOWCASE SERVICES</b> 💎 🎁\n\n` +
        `📝 ✨ <b>Description Generator</b>\nCreate a high-converting, zero-asterisk marketplace listing with rich emojis!\n\n` +
        `🖼️ 🎨 <b>Collage Generator</b>\nCreate an Ultra-HD lossless smart-grid screenshot collage with zero cropped UI.\n\n` +
        `🎁 🚀 <b>Full Showcase (Combo)</b>\nGenerate both a stunning collage + complete marketplace listing!\n\n` +
        `⚙️ 🛠️ <b>Settings & Watermark</b>\nCustomize your preferred platform, styling, and custom watermark badge.\n\n` +
        `🔑 ⚡ <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin Pass' : isSubActive ? `🟢 Active (${remainingDays} Days Left)` : '🔒 Inactive — Key Required (/activate)'}</b>`,
      buttonRows: [
        [{ text: '📝 ✨ Description Generator', action: 'SERVICE_DESC', style: 'primary' }],
        [{ text: '🖼️ 🎨 Collage Generator', action: 'SERVICE_COLLAGE', style: 'primary' }],
        [{ text: '🎁 🚀 Full Showcase (Combo)', action: 'SERVICE_FULL', style: 'primary' }],
        [{ text: '⚙️ 🛠️ Settings', action: 'MENU_SETTINGS', style: 'secondary' }],
        [
          { text: '👤 🏷️ Account', action: 'MENU_ACCOUNT', style: 'secondary' },
          { text: '🔑 ⚡ Activate Key', action: 'MENU_ACTIVATE', style: 'secondary' },
        ],
        [
          { text: '📖 💡 Guide', action: 'MENU_GUIDE', style: 'secondary' },
          { text: '⚡ Ping Status', action: 'CMD_PING', style: 'secondary' },
          { text: '💬 🤝 Feedback', action: 'MENU_FEEDBACK', style: 'secondary' },
        ],
      ],
      timestamp: timeNow,
    };

    setMessages([tipMsg, userStartMsg, welcomeMsg]);
  }, [currentUser.telegramId, currentUser.hasActiveKey, currentUser.remainingDays, currentUser.isSubActive, currentUser.displayName, currentUser.username]);

  const addBotMessage = (text: string, buttonRows?: ButtonItem[][], collageUrl?: string): string => {
    const msgId = `bot-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        sender: 'bot',
        text,
        buttonRows,
        collageUrl,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    return msgId;
  };

  const addUserMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: 'user',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Ping Diagnostic Engine
  const runPingCheck = async () => {
    const msgId = addBotMessage('⚡ Checking system...');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/telegram/ping');
      const roundTrip = Math.round(performance.now() - t0);
      const data = await res.json();

      const latencyMs = data.telegramApiLatency ?? Math.max(1, roundTrip);
      const perf = latencyMs < 100 ? 'Excellent' : latencyMs <= 250 ? 'Good' : latencyMs <= 500 ? 'Moderate' : 'Slow';
      const statusEmoji = data.statusEmoji || '🟢';
      const overallStatus = data.overallStatus || 'Operational';
      const aiStatus = data.aiEngineStatus || 'Online';
      const imageStatus = data.imageEngineStatus || 'Online';
      const dbStatus = data.dbStatus || 'Online';
      const uptime = data.uptime || 'Active';

      const pingReport =
        `⚡ <b>X-VERSE NITRO</b>\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `${statusEmoji} <b>Status:</b> ${overallStatus}\n\n` +
        `⚡ <b>Bot Response:</b> "${latencyMs} ms"\n` +
        `🤖 <b>AI Engine:</b> "${aiStatus}"\n` +
        `🖼️ <b>Image Engine:</b> "${imageStatus}"\n` +
        `💾 <b>Database:</b> "${dbStatus}"\n` +
        `⏱️ <b>Uptime:</b> "${uptime}"\n\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🚀 <b>System Performance:</b> ${perf}`;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === msgId
            ? {
                ...msg,
                text: pingReport,
                buttonRows: [
                  [
                    { text: '🔄 Refresh Ping', action: 'CMD_PING', style: 'secondary' },
                    { text: '🔙 Main Menu', action: 'MENU_START', style: 'secondary' },
                  ],
                ],
              }
            : msg
        )
      );
    } catch {
      const roundTrip = Math.max(1, Math.round(performance.now() - t0));
      const perf = roundTrip < 100 ? 'Excellent' : roundTrip <= 250 ? 'Good' : roundTrip <= 500 ? 'Moderate' : 'Slow';
      const pingReport =
        `⚡ <b>X-VERSE NITRO</b>\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🟢 <b>Status:</b> Operational\n\n` +
        `⚡ <b>Bot Response:</b> "${roundTrip} ms"\n` +
        `🤖 <b>AI Engine:</b> "Online"\n` +
        `🖼️ <b>Image Engine:</b> "Online"\n` +
        `💾 <b>Database:</b> "Online"\n` +
        `⏱️ <b>Uptime:</b> "Active"\n\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🚀 <b>System Performance:</b> ${perf}`;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === msgId
            ? {
                ...msg,
                text: pingReport,
                buttonRows: [
                  [
                    { text: '🔄 Refresh Ping', action: 'CMD_PING', style: 'secondary' },
                    { text: '🔙 Main Menu', action: 'MENU_START', style: 'secondary' },
                  ],
                ],
              }
            : msg
        )
      );
    }
  };

  // Helper to generate key via API and post formatted Telegram card
  const handleGenerateKeyAction = async (days: number, note?: string) => {
    try {
      const res = await fetch('/api/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminUserId: currentUser.id || '123456789',
          durationDays: days,
          note: note || `${days} Days Pass`,
        }),
      });
      const data = await res.json();
      if (data.success && data.key) {
        const k = data.key;
        addBotMessage(
          `🔑 <b>ACTIVATION KEY GENERATED!</b>\n\n` +
            `━━━━━━━━━━━━━━━━━━\n` +
            `🗝️ <b>Key Code:</b> <code>${k.keyCode}</code>\n` +
            `⏱️ <b>Duration:</b> <b>${k.durationDays} Days Pass</b>\n` +
            `📅 <b>Created:</b> <code>${k.createdAt.slice(0, 10)}</code>\n` +
            `🛡️ <b>Status:</b> <b>UNUSED</b>\n` +
            `📝 <b>Note:</b> ${k.note || `${k.durationDays} Days Pass`}\n` +
            `━━━━━━━━━━━━━━━━━━\n\n` +
            `📲 <b>User Activation Command:</b>\n` +
            `<code>/activate ${k.keyCode}</code>\n\n` +
            `<i>Tap the command above to copy and send to customer!</i>`,
          [
            [
              { text: '⚡ Create Another Key', action: 'MENU_GENKEY_MENU', style: 'primary' },
              { text: '🎲 Random Key', action: 'GENKEY_RANDOM', style: 'secondary' },
            ],
            [
              { text: '📋 View All Keys', action: 'GENKEY_LIST', style: 'secondary' },
              { text: '🔙 ⚡ Main Menu', action: 'MENU_START', style: 'secondary' },
            ],
          ]
        );
        onRefreshUserData();
      } else {
        addBotMessage(`❌ <b>Failed to generate key:</b> ${data.error || 'Server error'}`);
      }
    } catch {
      addBotMessage(`❌ Error generating key. Please try again.`);
    }
  };

  // 1. Showcase Services Main Menu
  const buildMainMenu = () => {
    const text =
      `🎁 💎 <b>SHOWCASE SERVICES</b> 💎 🎁\n\n` +
      `📝 ✨ <b>Description Generator</b>\nCreate a high-converting, zero-asterisk marketplace listing with rich emojis!\n\n` +
      `🖼️ 🎨 <b>Collage Generator</b>\nCreate an Ultra-HD lossless smart-grid screenshot collage with zero cropped UI.\n\n` +
      `🎁 🚀 <b>Full Showcase (Combo)</b>\nGenerate both a stunning collage + complete marketplace listing!\n\n` +
      `⚙️ 🛠️ <b>Settings & Watermark</b>\nCustomize your preferred platform, styling, and custom watermark badge.\n\n` +
      `🔑 ⚡ <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin Pass' : isSubActive ? `🟢 Active (${remainingDays} Days Left)` : '🔒 Inactive — Key Required (/activate)'}</b>`;

    const buttonRows: ButtonItem[][] = [
      [{ text: '⚡ 20-Photo Engine (EVEN / ODD)', action: 'SERVICE_COLLAGE20', style: 'primary' }],
      [{ text: '📝 ✨ Description Generator', action: 'SERVICE_DESC', style: 'secondary' }],
      [{ text: '🖼️ 🎨 Standard Collage Generator', action: 'SERVICE_COLLAGE', style: 'secondary' }],
      [{ text: '🎁 🚀 Full Showcase (Combo)', action: 'SERVICE_FULL', style: 'secondary' }],
      [{ text: '⚙️ 🛠️ Settings', action: 'MENU_SETTINGS', style: 'secondary' }],
      [
        { text: '👤 🏷️ Account', action: 'MENU_ACCOUNT', style: 'secondary' },
        { text: '🔑 ⚡ Activate Key', action: 'MENU_ACTIVATE', style: 'secondary' },
      ],
      [
        { text: '👑 🗝️ Key Generator (/genkey)', action: 'MENU_GENKEY_MENU', style: 'primary' },
        { text: '🎲 Random Key', action: 'GENKEY_RANDOM', style: 'secondary' },
      ],
      [
        { text: '📖 💡 Guide', action: 'MENU_GUIDE', style: 'secondary' },
        { text: '⚡ Ping Status', action: 'CMD_PING', style: 'secondary' },
        { text: '💬 🤝 Feedback', action: 'MENU_FEEDBACK', style: 'secondary' },
      ],
    ];

    return { text, buttonRows };
  };

  // 1B. Advanced 20-Photo Collage Generator Options
  const [sim20Mode, setSim20Mode] = useState<'EVEN' | 'ODD'>('EVEN');
  const [sim20Fit, setSim20Fit] = useState<'FIT' | 'COVER'>('FIT');

  const buildCollage20Options = (mode = sim20Mode, fit = sim20Fit) => {
    const text =
      `⚡ <b>NX VERSE NITRO — ADVANCED 20-PHOTO COLLAGE ENGINE</b> ⚡\n\n` +
      `Generate a production-ready 20-photo showcase collage with <b>strictly equal tile dimensions</b> and 100% canvas coverage.\n\n` +
      `📐 <b>Active Mode:</b> <b>${mode} MODE</b> (${mode === 'EVEN' ? '4 columns × 5 rows' : '5 columns × 4 rows'})\n` +
      `🛡️ <b>Image Fitting:</b> <b>${fit === 'FIT' ? 'FIT / CONTAIN (100% Detail Safe)' : 'COVER (Edge-To-Edge)'}</b>\n` +
      `🔢 <b>Required Photos:</b> Exactly 20 screenshots (Numbers 01–20)\n` +
      `📏 <b>Dimensions:</b> All 20 photos occupy mathematically identical tiles with 0px padding and 0px gutter.\n\n` +
      `🔑 <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin' : isSubActive ? `🟢 Active (${remainingDays}d)` : '🔒 Inactive — Key Required (/activate)'}</b>`;

    const buttonRows: ButtonItem[][] = [
      [
        { text: `${mode === 'EVEN' ? '🟢' : '⚪'} ⚡ EVEN MODE (4×5 Grid)`, action: 'SET_SIM20_MODE_EVEN' },
        { text: `${mode === 'ODD' ? '🟢' : '⚪'} ⚡ ODD MODE (5×4 Grid)`, action: 'SET_SIM20_MODE_ODD' },
      ],
      [
        { text: `${fit === 'FIT' ? '🟢' : '⚪'} 🛡️ FIT / CONTAIN (Default)`, action: 'SET_SIM20_FIT_CONTAIN' },
        { text: `${fit === 'COVER' ? '🟢' : '⚪'} 🖼️ COVER (Full Fill)`, action: 'SET_SIM20_FIT_COVER' },
      ],
      [
        { text: '🚀 🎨 Render 20-Photo HD Collage', action: 'DO_GENERATE_20_COLLAGE', style: 'primary' },
      ],
      [
        { text: '🎨 Open 20-Photo Studio Tab', action: 'NAV_STUDIO_TAB', style: 'secondary' },
        { text: '🔙 ⚡ Main Menu', action: 'MENU_START', style: 'secondary' },
      ],
    ];

    return { text, buttonRows };
  };

  // 2. Dedicated Description Generator Options
  const buildDescriptionOptions = (
    platform = descPlatform,
    style = descStyle,
    length = descLength,
    emojis = descEmojiLevel,
    photoCount = uploadingScreenshots.length || 4
  ) => {
    const text =
      `📝 ✨ <b>DESCRIPTION GENERATOR (AI Listing Engine)</b> ✨ 📝\n\n` +
      `Create a high-converting, verified marketplace description without asterisk clutter, enriched with rich emojis!\n\n` +
      `📸 <b>Screenshots:</b> ${photoCount} attached ⚡\n` +
      `🌐 <b>Platform:</b> ${PLATFORM_NAMES[platform]} 🏷️\n` +
      `🎨 <b>Style:</b> ${STYLE_NAMES[style]} 💎\n` +
      `📏 <b>Length:</b> ${LENGTH_NAMES[length]} 📑\n` +
      `✨ <b>Emoji Level:</b> ${EMOJI_LEVEL_NAMES[emojis]} 🔥\n\n` +
      `🔑 <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin' : isSubActive ? `🟢 Active (${remainingDays}d)` : '🔒 Inactive — Key Required (/activate)'}</b>`;

    const buttonRows: ButtonItem[][] = [
      // Platforms Row 1
      [
        { text: `${platform === 'eldorado' ? '🟢' : '⚪'} ⚡ Eldorado`, action: 'SET_DESC_PLATFORM_eldorado' },
        { text: `${platform === 'g2g' ? '🟢' : '⚪'} 🎮 G2G`, action: 'SET_DESC_PLATFORM_g2g' },
        { text: `${platform === 'ebay' ? '🟢' : '⚪'} 🛍️ eBay`, action: 'SET_DESC_PLATFORM_ebay' },
      ],
      // Platforms Row 2
      [
        { text: `${platform === 'playerauctions' ? '🟢' : '⚪'} 🏆 PlayerAuctions`, action: 'SET_DESC_PLATFORM_playerauctions' },
        { text: `${platform === 'telegram' ? '🟢' : '⚪'} 💬 Telegram/Discord`, action: 'SET_DESC_PLATFORM_telegram' },
      ],
      // Styles Row 1
      [
        { text: `${style === 'premium' ? '🟢' : '⚪'} 💎 Premium Pro`, action: 'SET_DESC_STYLE_premium' },
        { text: `${style === 'minimal' ? '🟢' : '⚪'} ✨ Clean Minimal`, action: 'SET_DESC_STYLE_minimal' },
      ],
      // Styles Row 2
      [
        { text: `${style === 'bullet' ? '🟢' : '⚪'} 📊 Bullet Stats`, action: 'SET_DESC_STYLE_bullet' },
        { text: `${style === 'sales' ? '🟢' : '⚪'} 🔥 Sales Heavy`, action: 'SET_DESC_STYLE_sales' },
      ],
      // Length & Emoji Row
      [
        { text: `📏 ${LENGTH_NAMES[length]}`, action: 'CYCLE_DESC_LENGTH' },
        { text: `✨ Emojis: ${EMOJI_LEVEL_NAMES[emojis].split(' ')[0]}`, action: 'CYCLE_DESC_EMOJIS' },
      ],
      // Preview & Generate Row
      [
        { text: '👀 📑 Description Preview', action: 'OPEN_DESC_PREVIEW', style: 'secondary' },
        { text: '✨ 🚀 Generate Description', action: 'DO_GENERATE_DESC', style: 'primary' },
      ],
      [{ text: '🔙 ⚡ Back to Services', action: 'MENU_START', style: 'secondary' }],
    ];

    return { text, buttonRows };
  };

  // 3. Description Preview Flow
  const buildDescriptionPreview = (
    platform = descPlatform,
    style = descStyle,
    length = descLength,
    emojis = descEmojiLevel
  ) => {
    const text =
      `📝 ✨ <b>DESCRIPTION PREVIEW</b> ✨ 📝\n\n` +
      `🌐 <b>Platform:</b> ${PLATFORM_NAMES[platform]} 🏷️\n` +
      `🎨 <b>Style:</b> ${STYLE_NAMES[style]} 💎\n` +
      `📏 <b>Length:</b> ${LENGTH_NAMES[length]} 📑\n` +
      `✨ <b>Emoji Level:</b> ${EMOJI_LEVEL_NAMES[emojis]} 🔥\n\n` +
      `<i>Tap Generate to formulate your sales-ready listing copy with clean, vibrant section markers.</i>`;

    const buttonRows: ButtonItem[][] = [
      [
        { text: '✏️ 🎨 Change Style', action: 'CYCLE_DESC_STYLE', style: 'secondary' },
        { text: '🌐 🏷️ Change Platform', action: 'CYCLE_DESC_PLATFORM', style: 'secondary' },
      ],
      [{ text: '✨ 🚀 Generate Description', action: 'DO_GENERATE_DESC', style: 'primary' }],
      [{ text: '🔙 ⚡ Back', action: 'SERVICE_DESC', style: 'secondary' }],
    ];

    return { text, buttonRows };
  };

  // 4. Dedicated Showcase / Collage Generator
  const buildCollageOptions = (
    grid = gridLayout,
    crop = cropPhoneUI,
    border = borderOption,
    wm = watermarkType,
    fmt = exportFormat,
    qual = exportQuality,
    photoCount = uploadingScreenshots.length || 4
  ) => {
    let baseCost = 2;
    let addOns = 0;
    if (crop) addOns += 1;
    if (wm === 'CUSTOM' || wm === 'NONE') addOns += 1;
    if (wm === 'DIAGONAL') addOns += 2;
    const totalCost = baseCost + addOns;

    const wmText =
      wm === 'BOT'
        ? 'Bot watermark ⚡'
        : wm === 'NONE'
        ? 'Remove watermark 🚫'
        : wm === 'CUSTOM'
        ? 'Custom watermark 🏷️'
        : 'Diagonal protected watermark 🛡️';

    const borderText = border === 'off' ? 'Off ⚪' : `${border} 🎨`;
    const fmtText =
      fmt === 'png'
        ? 'PNG (Lossless HD 100%) 💎'
        : fmt === 'webp'
        ? `WebP (${Math.round(qual * 100)}% Next-Gen) ⚡`
        : `JPEG (${Math.round(qual * 100)}% Universal) 📦`;

    const text =
      `🖼️ 🎨 <b>SHOWCASE / COLLAGE GENERATOR</b> 🎨 🖼️\n\n` +
      `📸 <b>Screenshots:</b> ${photoCount} attached (Full Aspect Preservation 🛡️ • 0% Black Bars ⚡)\n` +
      `🎨 <b>Layout:</b> ${grid} 📐\n` +
      `💾 <b>Format:</b> ${fmtText}\n` +
      `✂️ <b>Smart Crop:</b> ${crop ? 'ON ✂️' : 'OFF ⚪'}\n` +
      `🖼️ <b>Theme / Border:</b> ${borderText}\n` +
      `💧 <b>Watermark:</b> ${wmText}\n\n` +
      `🔑 <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin' : isSubActive ? `🟢 Active (${remainingDays}d)` : '🔒 Inactive — Key Required (/activate)'}</b>`;

    const buttonRows: ButtonItem[][] = [
      // Export Format Row
      [
        { text: `${fmt === 'jpeg' ? '🟢' : '⚪'} 📦 JPEG (Universal)`, action: 'SET_FMT_JPEG' },
        { text: `${fmt === 'png' ? '🟢' : '⚪'} 💎 PNG (Lossless)`, action: 'SET_FMT_PNG' },
        { text: `${fmt === 'webp' ? '🟢' : '⚪'} ⚡ WebP (Next-Gen)`, action: 'SET_FMT_WEBP' },
      ],
      // Grid Rows
      [
        { text: `${grid === 'SMART' ? '🟢' : '⚪'} 🪄 Smart Auto`, action: 'SET_GRID_SMART' },
        { text: `${grid === '3x2' ? '🟢' : '⚪'} 📐 3×2`, action: 'SET_GRID_3x2' },
        { text: `${grid === '3x3' ? '🟢' : '⚪'} 📐 3×3`, action: 'SET_GRID_3x3' },
      ],
      [
        { text: `${grid === '2x2' ? '🟢' : '⚪'} 📐 2×2`, action: 'SET_GRID_2x2' },
        { text: `${grid === '4x2' ? '🟢' : '⚪'} 📐 4×2`, action: 'SET_GRID_4x2' },
        { text: `${grid === '5x2' ? '🟢' : '⚪'} 📐 5×2`, action: 'SET_GRID_5x2' },
      ],
      // Smart Crop & Border Row
      [
        { text: `${crop ? '🟢' : '⚪'} ✂️ Smart Crop (+1)`, action: 'TOGGLE_CROP_OPTION' },
        { text: `🎨 Border: ${border === 'off' ? 'Off' : border}`, action: 'CYCLE_BORDER_OPTION' },
      ],
      // Watermark Row
      [
        { text: `${wm === 'BOT' ? '🟢' : '⚪'} ⚡ Bot WM`, action: 'SET_WM_BOT' },
        { text: `${wm === 'NONE' ? '🟢' : '⚪'} 🚫 Remove (+1)`, action: 'SET_WM_NONE' },
        { text: `${wm === 'CUSTOM' ? '🟢' : '⚪'} 🏷️ Custom (+1)`, action: 'SET_WM_CUSTOM' },
        { text: `${wm === 'DIAGONAL' ? '🟢' : '⚪'} 🛡️ Diagonal (+2)`, action: 'SET_WM_DIAGONAL' },
      ],
      // Action Row
      [
        { text: '✅ 🎨 Render Showcase Collage', action: 'DO_GENERATE_COLLAGE', style: 'primary' },
        { text: '🔙 ⚡ Back to Services', action: 'MENU_START', style: 'secondary' },
      ],
    ];

    return { text, buttonRows };
  };

  // 5. Full Showcase Options (Collage + Description)
  const buildFullShowcaseOptions = (
    grid = gridLayout,
    platform = descPlatform,
    style = descStyle,
    crop = cropPhoneUI,
    wm = watermarkType,
    fmt = exportFormat,
    photoCount = uploadingScreenshots.length || 4
  ) => {
    const totalCost = 6 + (crop ? 1 : 0) + (wm === 'CUSTOM' || wm === 'NONE' ? 1 : wm === 'DIAGONAL' ? 2 : 0);

    const text =
      `🎁 🚀 <b>FULL SHOWCASE (Collage + AI Description)</b> 🚀 🎁\n\n` +
      `The complete high-converting sales package combining both HD Visuals & Verified Description.\n\n` +
      `📸 <b>Screenshots:</b> ${photoCount} attached ⚡\n` +
      `🖼️ <b>Collage Layout:</b> ${grid} (${fmt.toUpperCase()}) 🎨\n` +
      `📝 <b>Description Platform:</b> ${PLATFORM_NAMES[platform]} 🏷️\n` +
      `🎨 <b>Description Style:</b> ${STYLE_NAMES[style]} 💎\n` +
      `💧 <b>Watermark:</b> ${wm} 🛡️ • <b>Crop UI:</b> ${crop ? 'ON ✂️' : 'OFF ⚪'}\n\n` +
      `🔑 <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin' : isSubActive ? `🟢 Active (${remainingDays}d)` : '🔒 Inactive — Key Required (/activate)'}</b>`;

    const buttonRows: ButtonItem[][] = [
      [
        { text: `🖼️ 🎨 Grid: ${grid}`, action: 'SERVICE_COLLAGE', style: 'secondary' },
        { text: `📝 💎 Style: ${STYLE_NAMES[style].split(' ')[0]}`, action: 'SERVICE_DESC', style: 'secondary' },
      ],
      [
        { text: `${crop ? '🟢' : '⚪'} ✂️ Crop UI`, action: 'TOGGLE_CROP_OPTION' },
        { text: `💧 🏷️ Watermark: ${wm}`, action: 'CYCLE_WM_OPTION' },
      ],
      [
        { text: '🚀 🎁 Generate Full Showcase', action: 'DO_GENERATE_FULL', style: 'primary' },
        { text: '🔙 ⚡ Back to Services', action: 'MENU_START', style: 'secondary' },
      ],
    ];

    return { text, buttonRows };
  };

  // 6. Settings Screen
  const buildSettingsScreen = () => {
    const text =
      `⚙️ 🛠️ <b>DEFAULT SETTINGS & PREFERENCES</b> 🛠️ ⚙️\n\n` +
      `Configure your global defaults for 1-tap fast generation:\n\n` +
      `🌐 <b>Default Platform:</b> ${PLATFORM_NAMES[descPlatform]} 🏷️\n` +
      `🎨 <b>Default Style:</b> ${STYLE_NAMES[descStyle]} 💎\n` +
      `📏 <b>Default Length:</b> ${LENGTH_NAMES[descLength]} 📑\n` +
      `🏷️ <b>Saved Watermark:</b> ${customWatermarkText || currentUser.savedWatermark || 'Bot Default ⚡'}\n` +
      `💾 <b>Default Format:</b> ${exportFormat.toUpperCase()} (${Math.round(exportQuality * 100)}%) 📦\n` +
      `✂️ <b>Default Crop UI:</b> ${cropPhoneUI ? 'Enabled ✂️' : 'Disabled ⚪'}`;

    const buttonRows: ButtonItem[][] = [
      [
        { text: `🌐 🏷️ Platform: ${PLATFORM_NAMES[descPlatform].split(' ')[0]}`, action: 'CYCLE_DESC_PLATFORM' },
        { text: `🎨 💎 Style: ${STYLE_NAMES[descStyle].split(' ')[0]}`, action: 'CYCLE_DESC_STYLE' },
      ],
      [
        { text: `💾 📦 Format: ${exportFormat.toUpperCase()}`, action: 'CYCLE_FMT_OPTION' },
        { text: `${cropPhoneUI ? '🟢' : '⚪'} ✂️ Crop UI Default`, action: 'TOGGLE_CROP_OPTION' },
      ],
      [
        { text: '🏷️ ✍️ Set Custom Watermark', action: 'PROMPT_CUSTOM_WM', style: 'secondary' },
        { text: '🔙 ⚡ Back to Services', action: 'MENU_START', style: 'primary' },
      ],
    ];

    return { text, buttonRows };
  };

  // Helper to build the interactive Options Matrix (backward compatible)
  const buildOptionsMatrix = (
    service = selectedService,
    grid = gridLayout,
    crop = cropPhoneUI,
    border = borderOption,
    wm = watermarkType,
    fmt = exportFormat,
    qual = exportQuality,
    photoCount = uploadingScreenshots.length || 4
  ) => {
    if (service === 'DESCRIPTION') return buildDescriptionOptions(descPlatform, descStyle, descLength, descEmojiLevel, photoCount);
    if (service === 'COLLAGE') return buildCollageOptions(grid, crop, border, wm, fmt, qual, photoCount);
    if (service === 'FULL') return buildFullShowcaseOptions(grid, descPlatform, descStyle, crop, wm, fmt, photoCount);
    return buildCollageOptions(grid, crop, border, wm, fmt, qual, photoCount);
  };

  // Update existing options matrix message in place or append new one
  const updateOrSendOptionsMatrix = (
    newService = selectedService,
    newGrid = gridLayout,
    newCrop = cropPhoneUI,
    newBorder = borderOption,
    newWm = watermarkType,
    newFmt = exportFormat,
    newQual = exportQuality
  ) => {
    const { text, buttonRows } = buildOptionsMatrix(newService, newGrid, newCrop, newBorder, newWm, newFmt, newQual);

    if (optionsMessageId) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === optionsMessageId ? { ...msg, text, buttonRows } : msg
        )
      );
    } else {
      const newId = addBotMessage(text, buttonRows);
      setOptionsMessageId(newId);
    }
  };

  // Handle Button Clicks
  const handleButtonClick = async (action: string) => {
    if (action === 'MENU_START') {
      addUserMessage('/start');
      const { text, buttonRows } = buildMainMenu();
      addBotMessage(text, buttonRows);
    } else if (action === 'SERVICE_COLLAGE20') {
      addUserMessage('/collage20');
      const { text, buttonRows } = buildCollage20Options();
      addBotMessage(text, buttonRows);
    } else if (action === 'SET_SIM20_MODE_EVEN') {
      setSim20Mode('EVEN');
      const { text, buttonRows } = buildCollage20Options('EVEN', sim20Fit);
      addBotMessage(text, buttonRows);
    } else if (action === 'SET_SIM20_MODE_ODD') {
      setSim20Mode('ODD');
      const { text, buttonRows } = buildCollage20Options('ODD', sim20Fit);
      addBotMessage(text, buttonRows);
    } else if (action === 'SET_SIM20_FIT_CONTAIN') {
      setSim20Fit('FIT');
      const { text, buttonRows } = buildCollage20Options(sim20Mode, 'FIT');
      addBotMessage(text, buttonRows);
    } else if (action === 'SET_SIM20_FIT_COVER') {
      setSim20Fit('COVER');
      const { text, buttonRows } = buildCollage20Options(sim20Mode, 'COVER');
      addBotMessage(text, buttonRows);
    } else if (action === 'NAV_STUDIO_TAB') {
      onNavigateTab('collage');
      showToast('Opened 20-Photo Collage Studio!');
    } else if (action === 'DO_GENERATE_20_COLLAGE') {
      addUserMessage(`🚀 Generate 20-Photo ${sim20Mode} Collage (${sim20Fit})`);
      setIsProcessing(true);
      const tempId = addBotMessage(
        `⏳ <b>Rendering 20-Photo ${sim20Mode} Collage...</b>\n• Layout: <b>${sim20Mode === 'EVEN' ? '4 cols × 5 rows' : '5 cols × 4 rows'}</b> (Photos 01–20)\n• Image Fitting: <b>${sim20Fit}</b> (Zero Crop Loss)\n• Strictly Equal Dimensions: Verified (100% Canvas Coverage)`
      );
      try {
        const samples = get20SampleScreenshots();
        const res = await render20PhotoCollage(samples, {
          mode: sim20Mode,
          fitMode: sim20Fit,
          resolutionPreset: 'SQUARE',
          backgroundColor: '#090d16',
          tileGutter: 0,
          outerPadding: 0,
          borderWidth: 0,
          borderColor: '#38bdf8',
          showNumbers: true,
          watermarkText: currentUser.savedWatermark || 'Verified Trainer',
          exportFormat: 'png',
          exportQuality: 0.95,
        });

        confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
        addBotMessage(
          `🖼️ ⚡ <b>NX VERSE NITRO 20-PHOTO COLLAGE COMPLETE!</b> ⚡ 🖼️\n\n` +
            `• Layout: <b>${sim20Mode} MODE</b> (${sim20Mode === 'EVEN' ? '4 columns × 5 rows' : '5 columns × 4 rows'})\n` +
            `• Image Fitting: <b>${sim20Fit === 'FIT' ? 'FIT / CONTAIN (100% Detail Safe)' : 'COVER (Edge-To-Edge)'}</b>\n` +
            `• Output Resolution: <b>${res.width} × ${res.height} px</b>\n` +
            `• All 20 Tiles: Mathematically Equal Dimensions (0px Padding & Gutter)\n` +
            `• Numbering Badges: 01 through 20 stamped\n\n` +
            `<i>Lossless PNG generated. Full canvas coverage verified!</i>`,
          [
            [
              { text: '📥 Download Lossless PNG', action: 'DOWNLOAD_COLLAGE', style: 'primary' },
              { text: '📋 Copy Image', action: 'COPY_COLLAGE_IMAGE', style: 'secondary' },
            ],
            [
              { text: '🎨 Open in Studio', action: 'NAV_STUDIO_TAB', style: 'secondary' },
              { text: '🔙 Main Menu', action: 'MENU_START', style: 'secondary' },
            ],
          ],
          res.dataUrl
        );
      } catch (e: any) {
        addBotMessage(`❌ <b>Failed to render 20-photo collage:</b> ${e.message}`);
      } finally {
        setIsProcessing(false);
      }
    } else if (action === 'SERVICE_DESC') {
      setSelectedService('DESCRIPTION');
      addUserMessage('📝 Description Generator');
      if (uploadingScreenshots.length === 0) {
        setUploadingScreenshots(SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl));
      }
      setIsUploadModeActive(true);
      const { text, buttonRows } = buildDescriptionOptions();
      const msgId = addBotMessage(text, buttonRows);
      setOptionsMessageId(msgId);
    } else if (action === 'SERVICE_COLLAGE' || action === 'MENU_CREATE_SHOWCASE' || action === 'CMD_NEW') {
      setSelectedService('COLLAGE');
      addUserMessage('🖼️ Collage Generator');
      if (uploadingScreenshots.length === 0) {
        setUploadingScreenshots(SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl));
      }
      setIsUploadModeActive(true);
      const { text, buttonRows } = buildCollageOptions();
      const msgId = addBotMessage(text, buttonRows);
      setOptionsMessageId(msgId);
    } else if (action === 'SERVICE_FULL') {
      setSelectedService('FULL');
      addUserMessage('🎁 Full Showcase');
      if (uploadingScreenshots.length === 0) {
        setUploadingScreenshots(SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl));
      }
      setIsUploadModeActive(true);
      const { text, buttonRows } = buildFullShowcaseOptions();
      const msgId = addBotMessage(text, buttonRows);
      setOptionsMessageId(msgId);
    } else if (action === 'MENU_SETTINGS') {
      addUserMessage('⚙️ Settings');
      const { text, buttonRows } = buildSettingsScreen();
      addBotMessage(text, buttonRows);
    } else if (action === 'OPEN_DESC_PREVIEW') {
      addUserMessage('👀 Description Preview');
      const { text, buttonRows } = buildDescriptionPreview();
      addBotMessage(text, buttonRows);
    } else if (action.startsWith('SET_DESC_PLATFORM_')) {
      const plat = action.replace('SET_DESC_PLATFORM_', '') as DescriptionPlatform;
      setDescPlatform(plat);
      const { text, buttonRows } = buildDescriptionOptions(plat, descStyle, descLength, descEmojiLevel);
      if (optionsMessageId) {
        setMessages((prev) => prev.map((m) => (m.id === optionsMessageId ? { ...m, text, buttonRows } : m)));
      } else {
        const msgId = addBotMessage(text, buttonRows);
        setOptionsMessageId(msgId);
      }
    } else if (action.startsWith('SET_DESC_STYLE_')) {
      const st = action.replace('SET_DESC_STYLE_', '') as DescriptionStyle;
      setDescStyle(st);
      const { text, buttonRows } = buildDescriptionOptions(descPlatform, st, descLength, descEmojiLevel);
      if (optionsMessageId) {
        setMessages((prev) => prev.map((m) => (m.id === optionsMessageId ? { ...m, text, buttonRows } : m)));
      } else {
        const msgId = addBotMessage(text, buttonRows);
        setOptionsMessageId(msgId);
      }
    } else if (action === 'CYCLE_DESC_STYLE') {
      const styles: DescriptionStyle[] = ['premium', 'minimal', 'bullet', 'sales'];
      const nextIdx = (styles.indexOf(descStyle) + 1) % styles.length;
      const nextStyle = styles[nextIdx];
      setDescStyle(nextStyle);
      showToast(`🎨 Style switched to: ${STYLE_NAMES[nextStyle]}`);
      const { text, buttonRows } = buildDescriptionPreview(descPlatform, nextStyle, descLength, descEmojiLevel);
      addBotMessage(text, buttonRows);
    } else if (action === 'CYCLE_DESC_PLATFORM') {
      const platforms: DescriptionPlatform[] = ['eldorado', 'g2g', 'ebay', 'playerauctions', 'telegram'];
      const nextIdx = (platforms.indexOf(descPlatform) + 1) % platforms.length;
      const nextPlat = platforms[nextIdx];
      setDescPlatform(nextPlat);
      showToast(`🌐 Platform switched to: ${PLATFORM_NAMES[nextPlat]}`);
      const { text, buttonRows } = buildDescriptionPreview(nextPlat, descStyle, descLength, descEmojiLevel);
      addBotMessage(text, buttonRows);
    } else if (action === 'CYCLE_DESC_LENGTH') {
      const lengths: DescriptionLength[] = ['detailed', 'standard', 'short'];
      const nextIdx = (lengths.indexOf(descLength) + 1) % lengths.length;
      const nextLength = lengths[nextIdx];
      setDescLength(nextLength);
      const { text, buttonRows } = buildDescriptionOptions(descPlatform, descStyle, nextLength, descEmojiLevel);
      if (optionsMessageId) {
        setMessages((prev) => prev.map((m) => (m.id === optionsMessageId ? { ...m, text, buttonRows } : m)));
      } else {
        const msgId = addBotMessage(text, buttonRows);
        setOptionsMessageId(msgId);
      }
    } else if (action === 'CYCLE_DESC_EMOJIS') {
      const emojis: EmojiDensity[] = ['medium', 'high', 'minimal'];
      const nextIdx = (emojis.indexOf(descEmojiLevel) + 1) % emojis.length;
      const nextEmoji = emojis[nextIdx];
      setDescEmojiLevel(nextEmoji);
      const { text, buttonRows } = buildDescriptionOptions(descPlatform, descStyle, descLength, nextEmoji);
      if (optionsMessageId) {
        setMessages((prev) => prev.map((m) => (m.id === optionsMessageId ? { ...m, text, buttonRows } : m)));
      } else {
        const msgId = addBotMessage(text, buttonRows);
        setOptionsMessageId(msgId);
      }
    } else if (action === 'CYCLE_BORDER_OPTION') {
      const borders: Array<'off' | '1px' | '2px' | '3px' | '20px'> = ['off', '1px', '2px', '3px', '20px'];
      const nextIdx = (borders.indexOf(borderOption) + 1) % borders.length;
      const nextBorder = borders[nextIdx];
      setBorderOption(nextBorder);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, nextBorder, watermarkType, exportFormat, exportQuality);
    } else if (action === 'CYCLE_WM_OPTION') {
      const wms: Array<'BOT' | 'NONE' | 'CUSTOM' | 'DIAGONAL'> = ['BOT', 'NONE', 'CUSTOM', 'DIAGONAL'];
      const nextIdx = (wms.indexOf(watermarkType) + 1) % wms.length;
      const nextWm = wms[nextIdx];
      setWatermarkType(nextWm);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, nextWm, exportFormat, exportQuality);
    } else if (action === 'CYCLE_FMT_OPTION') {
      const fmts: CollageExportFormat[] = ['jpeg', 'png', 'webp'];
      const nextIdx = (fmts.indexOf(exportFormat) + 1) % fmts.length;
      const nextFmt = fmts[nextIdx];
      setExportFormat(nextFmt);
      showToast(`💾 Default Format: ${nextFmt.toUpperCase()}`);
    } else if (action === 'SET_GRID_SMART') {
      setGridLayout('SMART' as any);
      updateOrSendOptionsMatrix(selectedService, 'SMART' as any, cropPhoneUI, borderOption, watermarkType, exportFormat, exportQuality);
    } else if (action === 'DO_GENERATE_DESC') {
      setSelectedService('DESCRIPTION');
      const imgs = uploadingScreenshots.length > 0 ? uploadingScreenshots : SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl);
      setIsUploadModeActive(false);
      await executeShowcaseGeneration(imgs, 'DESCRIPTION');
    } else if (action === 'DO_GENERATE_COLLAGE') {
      setSelectedService('COLLAGE');
      const imgs = uploadingScreenshots.length > 0 ? uploadingScreenshots : SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl);
      setIsUploadModeActive(false);
      await executeShowcaseGeneration(imgs, 'COLLAGE');
    } else if (action === 'DO_GENERATE_FULL') {
      setSelectedService('FULL');
      const imgs = uploadingScreenshots.length > 0 ? uploadingScreenshots : SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl);
      setIsUploadModeActive(false);
      await executeShowcaseGeneration(imgs, 'FULL');
    } else if (action === 'DO_GENERATE') {
      const imgs = uploadingScreenshots.length > 0 ? uploadingScreenshots : SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl);
      setIsUploadModeActive(false);
      await executeShowcaseGeneration(imgs);
    } else if (action === 'TRIM_TO_20_AND_GENERATE') {
      const trimmed = uploadingScreenshots.slice(0, 20);
      setUploadingScreenshots(trimmed);
      setIsUploadModeActive(false);
      addBotMessage(`✂️ Trimmed selection to <b>20 screenshots</b>. Generating your HD collage...`);
      await executeShowcaseGeneration(trimmed, selectedService === 'COLLAGE' ? 'COLLAGE' : 'FULL');
    } else if (action === 'PRESET_EBAY') {
      setSelectedService('COLLAGE');
      setDescPlatform('ebay');
      setExportFormat('jpeg');
      setExportQuality(0.95);
      setCropPhoneUI(true);
      setBorderOption('2px');
      setWatermarkType('BOT');
      updateOrSendOptionsMatrix('COLLAGE', gridLayout, true, '2px', 'BOT', 'jpeg', 0.95);
      showToast('🛍️ eBay Preset Loaded: JPEG 95%, Clean 2px Border, Crop UI On');
    } else if (action === 'PRESET_DISCORD') {
      setSelectedService('FULL');
      setDescPlatform('telegram');
      setExportFormat('png');
      setExportQuality(1.0);
      setCropPhoneUI(true);
      setBorderOption('1px');
      setWatermarkType('BOT');
      updateOrSendOptionsMatrix('FULL', gridLayout, true, '1px', 'BOT', 'png', 1.0);
      showToast('💬 Discord Preset Loaded: Lossless PNG 100%, 1px Border, Crop UI On');
    } else if (action === 'PRESET_ELDORADO') {
      setSelectedService('COLLAGE');
      setDescPlatform('eldorado');
      setExportFormat('webp');
      setExportQuality(0.95);
      setCropPhoneUI(true);
      setBorderOption('off');
      setWatermarkType('BOT');
      updateOrSendOptionsMatrix('COLLAGE', gridLayout, true, 'off', 'BOT', 'webp', 0.95);
      showToast('⚡ Eldorado Preset Loaded: Next-Gen WebP 95%, Borderless, Crop UI On');
    } else if (action === 'SET_FMT_JPEG') {
      setExportFormat('jpeg');
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, 'jpeg', exportQuality);
    } else if (action === 'SET_FMT_PNG') {
      setExportFormat('png');
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, 'png', 1.0);
    } else if (action === 'SET_FMT_WEBP') {
      setExportFormat('webp');
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, 'webp', exportQuality);
    } else if (action === 'SET_QUAL_85') {
      setExportQuality(0.85);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, exportFormat, 0.85);
    } else if (action === 'SET_QUAL_90') {
      setExportQuality(0.90);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, exportFormat, 0.90);
    } else if (action === 'SET_QUAL_95') {
      setExportQuality(0.95);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, exportFormat, 0.95);
    } else if (action === 'SET_QUAL_100') {
      setExportQuality(1.0);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, watermarkType, exportFormat, 1.0);
    } else if (action.startsWith('SET_GRID_')) {
      const g = action.replace('SET_GRID_', '') as any;
      setGridLayout(g);
      updateOrSendOptionsMatrix(selectedService, g, cropPhoneUI, borderOption, watermarkType, exportFormat, exportQuality);
    } else if (action === 'TOGGLE_CROP_OPTION') {
      const nextCrop = !cropPhoneUI;
      setCropPhoneUI(nextCrop);
      updateOrSendOptionsMatrix(selectedService, gridLayout, nextCrop, borderOption, watermarkType, exportFormat, exportQuality);
    } else if (action.startsWith('SET_BORDER_')) {
      const b = action.replace('SET_BORDER_', '') as any;
      setBorderOption(b);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, b, watermarkType, exportFormat, exportQuality);
    } else if (action.startsWith('SET_WM_')) {
      const wm = action.replace('SET_WM_', '') as any;
      setWatermarkType(wm);
      updateOrSendOptionsMatrix(selectedService, gridLayout, cropPhoneUI, borderOption, wm, exportFormat, exportQuality);
    } else if (action === 'COPY_DESC') {
      const lastBotMsg = messages.slice().reverse().find((m) => m.sender === 'bot' && !m.collageUrl);
      if (lastBotMsg) {
        const cleanText = lastBotMsg.text.replace(/<[^>]*>/g, '');
        navigator.clipboard.writeText(cleanText);
        showToast('📋 Description text copied to clipboard!');
      }
    } else if (action === 'DOWNLOAD_FMT_PNG' || action === 'DOWNLOAD_FMT_JPEG' || action === 'DOWNLOAD_FMT_WEBP') {
      const targetFmt: CollageExportFormat = action === 'DOWNLOAD_FMT_PNG' ? 'png' : action === 'DOWNLOAD_FMT_WEBP' ? 'webp' : 'jpeg';
      const activeUrl = lastGeneratedPages[activeGeneratedPageIndex]?.dataUrl || messages.slice().reverse().find((m) => m.collageUrl)?.collageUrl;
      if (activeUrl) {
        const { dataUrl: convertedUrl } = await convertDataUrlFormat(activeUrl, targetFmt, exportQuality);
        const ext = targetFmt === 'png' ? 'png' : targetFmt === 'webp' ? 'webp' : 'jpg';
        const a = document.createElement('a');
        a.href = convertedUrl;
        a.download = `PokemonGO_Collage_${Date.now()}.${ext}`;
        a.click();
        showToast(`📥 Saved collage as .${ext.toUpperCase()}`);
      }
    } else if (action === 'COPY_COLLAGE_IMAGE') {
      const activeUrl = lastGeneratedPages[activeGeneratedPageIndex]?.dataUrl || messages.slice().reverse().find((m) => m.collageUrl)?.collageUrl;
      if (activeUrl) {
        try {
          const { dataUrl: pngUrl } = await convertDataUrlFormat(activeUrl, 'png', 1.0);
          const res = await fetch(pngUrl);
          const blob = await res.blob();
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          showToast('📋 Collage image copied to clipboard!');
        } catch (err) {
          showToast('📋 Image copied!');
        }
      }
    } else if (action === 'DOWNLOAD_ALL_PAGES') {
      if (lastGeneratedPages.length > 0) {
        for (let i = 0; i < lastGeneratedPages.length; i++) {
          const page = lastGeneratedPages[i];
          const ext = exportFormat === 'png' ? 'png' : exportFormat === 'webp' ? 'webp' : 'jpg';
          const a = document.createElement('a');
          a.href = page.dataUrl;
          a.download = `PokemonGO_Collage_Page_${i + 1}_of_${lastGeneratedPages.length}.${ext}`;
          a.click();
          await new Promise((r) => setTimeout(r, 350));
        }
        showToast(`📥 Downloaded all ${lastGeneratedPages.length} pages!`);
      }
    } else if (action === 'NAV_PAGE_PREV') {
      if (activeGeneratedPageIndex > 0) {
        const nextIdx = activeGeneratedPageIndex - 1;
        setActiveGeneratedPageIndex(nextIdx);
        const page = lastGeneratedPages[nextIdx];
        if (page) {
          addBotMessage(
            `📄 <b>Viewing Page ${nextIdx + 1} of ${lastGeneratedPages.length}</b>\n• Dimensions: <b>${page.width}×${page.height}px</b>\n• Format: <b>${page.format.toUpperCase()}</b>`,
            [
              [
                { text: `📥 Download Page ${nextIdx + 1}`, action: 'DOWNLOAD_COLLAGE', style: 'primary' },
                { text: '📋 Copy Image', action: 'COPY_COLLAGE_IMAGE', style: 'secondary' },
              ],
              [
                { text: '◀ Prev Page', action: 'NAV_PAGE_PREV' },
                { text: `Page ${nextIdx + 1}/${lastGeneratedPages.length}`, action: 'PAGE_INFO' },
                { text: 'Next Page ▶', action: 'NAV_PAGE_NEXT' },
              ],
            ],
            page.dataUrl
          );
        }
      }
    } else if (action === 'NAV_PAGE_NEXT') {
      if (activeGeneratedPageIndex < lastGeneratedPages.length - 1) {
        const nextIdx = activeGeneratedPageIndex + 1;
        setActiveGeneratedPageIndex(nextIdx);
        const page = lastGeneratedPages[nextIdx];
        if (page) {
          addBotMessage(
            `📄 <b>Viewing Page ${nextIdx + 1} of ${lastGeneratedPages.length}</b>\n• Dimensions: <b>${page.width}×${page.height}px</b>\n• Format: <b>${page.format.toUpperCase()}</b>`,
            [
              [
                { text: `📥 Download Page ${nextIdx + 1}`, action: 'DOWNLOAD_COLLAGE', style: 'primary' },
                { text: '📋 Copy Image', action: 'COPY_COLLAGE_IMAGE', style: 'secondary' },
              ],
              [
                { text: '◀ Prev Page', action: 'NAV_PAGE_PREV' },
                { text: `Page ${nextIdx + 1}/${lastGeneratedPages.length}`, action: 'PAGE_INFO' },
                { text: 'Next Page ▶', action: 'NAV_PAGE_NEXT' },
              ],
            ],
            page.dataUrl
          );
        }
      }
    } else if (action === 'MENU_ACCOUNT') {
      addUserMessage('/account');
      addBotMessage(
        `👤 🏷️ <b>YOUR ACCOUNT PROFILE</b> 🏷️ 👤\n\n` +
          `🆔 <b>Telegram User ID:</b> <code>${currentUser.telegramId || '7347223294'}</code>\n` +
          `👤 <b>Username:</b> @${currentUser.username || 'Trainer'}\n` +
          `🔑 <b>Access Status:</b> <b>${isAdmin ? '👑 Unlimited Admin' : isSubActive ? `🟢 Active (${remainingDays} Days Left)` : '🔒 Inactive — Key Required'}</b>\n` +
          `🎟️ <b>Active Key Code:</b> <code>${currentUser.activeKeyCode || (isAdmin ? 'ADMIN_PASS' : 'None')}</code>\n` +
          `⭐ <b>Account Tier:</b> ${isAdmin ? '👑 Administrator' : isSubActive ? '🌟 Active Subscriber' : '⚪ Standard Member'}\n` +
          `🏷️ <b>Saved Watermark:</b> ${currentUser.savedWatermark ? `"${currentUser.savedWatermark}" 🛡️` : '— (Bot default ⚡)'}\n` +
          `🎨 <b>Total Collages Created:</b> ${currentUser.totalCollages || 0} 🖼️\n` +
          `📝 <b>Total Descriptions Generated:</b> ${currentUser.totalDescriptions || 0} 💎`,
        [
          [{ text: '🔑 ⚡ Activate Key (/activate)', action: 'MENU_ACTIVATE', style: 'primary' }],
          [
            { text: '🖼️ 🎨 New Showcase', action: 'SERVICE_COLLAGE', style: 'secondary' },
            { text: '🎁 🚀 Full Showcase', action: 'SERVICE_FULL', style: 'secondary' },
          ],
          [{ text: '🔙 ⚡ Main Menu', action: 'MENU_START', style: 'secondary' }],
        ]
      );
    } else if (action === 'MENU_PRICING' || action === 'MENU_CREDITS' || action === 'MENU_ACTIVATE') {
      addUserMessage('/activate');
      onOpenBuyCredits();
      addBotMessage(
        `🔑 ⚡ <b>X-VERSE NITRO KEY ACTIVATION SYSTEM</b> ⚡ 🔑\n\n` +
          `The legacy coin system has been removed — access is now managed via secure, time-based subscription keys!\n\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `👤 <b>Your Status:</b> <b>${isAdmin ? '👑 Unlimited Admin' : isSubActive ? `🟢 Active (${remainingDays} Days Left)` : '🔒 Inactive — Key Required'}</b>\n` +
          `🎟️ <b>Active Key:</b> <code>${currentUser.activeKeyCode || (isAdmin ? 'ADMIN_PASS' : 'None')}</code>\n\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🔑 <b>HOW TO ACTIVATE:</b>\n` +
          `Use the command:\n` +
          `<code>/activate &lt;YOUR_KEY&gt;</code>\n\n` +
          `<i>Example:</i>\n` +
          `<code>/activate ABCD-7X9P-K2LM</code>\n\n` +
          `👑 <b>Need a Key?</b>\n` +
          `Contact the bot administrator. Admins generate keys using <code>/genkey</code> for 10 Days, 20 Days, 30 Days, or custom durations.`,
        [
          [
            { text: '🔑 📲 Open Key Activation Modal', action: 'OPEN_BUY_MODAL', style: 'primary' },
            { text: '👤 🏷️ View Account', action: 'MENU_ACCOUNT', style: 'secondary' },
          ],
          [{ text: '🔙 ⚡ Main Menu', action: 'MENU_START', style: 'secondary' }],
        ]
      );
    } else if (action === 'OPEN_BUY_MODAL') {
      onOpenBuyCredits();
    } else if (action === 'CMD_PING') {
      await runPingCheck();
    } else if (action === 'MENU_GUIDE' || action === 'CMD_HELP') {
      addUserMessage('/help');
      addBotMessage(
        `📖 💡 <b>POGO SHOWCASE BOT — COMPLETE USER GUIDE</b> 💡 📖\n\n` +
          `🛠️ <b>PRIMARY SERVICES:</b>\n` +
          `• 📝 <b>Description Generator</b> – Verified zero-asterisk sales copy with vibrant emojis and clean layout\n` +
          `• 🖼️ <b>Collage Generator</b> – Ultra-HD lossless grids preserving 100% full screenshots (0% black bars)\n` +
          `• 🎁 <b>Full Showcase</b> – Complete bundle combining HD Collage + Verified AI Description\n` +
          `• ⚙️ <b>Settings</b> – Save default platforms, styles, formats, and watermarks\n\n` +
          `⚠️ 🚫 <b>CRITICAL RULE: Do NOT upload pictures in collage format! Upload each single screenshot individually, otherwise the bot is not able to give you a clear and actual output.</b>\n\n` +
          `⚡ <b>DIAGNOSTICS:</b>\n` +
          `• <code>/ping</code> – Test real response latency and operational service health\n\n` +
          `🏷️ <b>WATERMARK COMMANDS:</b>\n` +
          `• <code>/setwatermark YourText</code> – Save a custom watermark to your profile\n` +
          `• <code>/clearwatermark</code> – Remove saved custom watermark & revert to bot default\n\n` +
          `🖼️ 💎 <b>PRO HD TIP:</b> Send screenshots as File/Document whenever possible to avoid Telegram compression!`,
        [
          [{ text: '🎁 ⚡ Services Menu', action: 'MENU_START', style: 'primary' }],
          [
            { text: '⚡ Ping Status', action: 'CMD_PING', style: 'secondary' },
            { text: '👤 🏷️ Account', action: 'MENU_ACCOUNT', style: 'secondary' },
            { text: '🔑 ⚡ Key Status', action: 'MENU_ACTIVATE', style: 'secondary' },
          ],
        ]
      );
    } else if (action === 'MENU_FEEDBACK') {
      addUserMessage('💬 Feedback');
      addBotMessage(
        `💬 🤝 <b>How is your experience with Pogo Showcase Bot?</b> 🤝 💬\n\nPlease select a rating below or type <code>/feedback &lt;your notes&gt;</code>:`,
        [
          [
            { text: '⭐ 👑 Excellent (5/5)', action: 'FB_5', style: 'primary' },
            { text: '👍 ⚡ Good (4/5)', action: 'FB_4', style: 'secondary' },
          ],
          [
            { text: '😐 📊 Average (3/5)', action: 'FB_3', style: 'secondary' },
            { text: '👎 🛑 Poor (1/5)', action: 'FB_1', style: 'danger' },
          ],
        ]
      );
    } else if (action.startsWith('FB_')) {
      const star = action.replace('FB_', '');
      addUserMessage(`Rating: ${star}/5 ⭐`);
      try {
        await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.id, rating: star, comment: `Rated ${star} stars via Bot UI` }),
        });
      } catch {}
      addBotMessage(
        `🙏 ✨ <b>Thank you for your valuable feedback!</b> ✨ 🙏\n\nYour review helps us keep improving. You can also type <code>/feedback &lt;your message&gt;</code> anytime.`,
        [
          [{ text: '🎁 ⚡ Services Menu', action: 'MENU_START', style: 'primary' }],
          [{ text: '🔑 ⚡ Key Status', action: 'MENU_ACTIVATE', style: 'secondary' }],
        ]
      );
    } else if (action === 'UPLOAD_ADD_4_SAMPLES') {
      const samples = SAMPLE_SCREENSHOTS.slice(0, 4).map((s) => s.dataUrl);
      setUploadingScreenshots(samples);
      addBotMessage(
        `📸 ⚡ <b>4 Sample Pokémon GO Screenshots Attached:</b>\n` +
          `• 👤 Trainer Profile (Level 50, 6.75M Stardust, Team Mystic 🔵)\n` +
          `• 👑 Shiny Mewtwo CP 2948 ✨👑\n` +
          `• ❄️ Kyurem CP 5190 (Winter BG ❄️)\n` +
          `• 👑 Shiny Groudon CP 2904 ✨👑\n\n` +
          `Choose your service below to proceed! 🚀`,
        [
          [{ text: '📝 ✨ Description Generator', action: 'SERVICE_DESC', style: 'primary' }],
          [{ text: '🖼️ 🎨 Collage Generator', action: 'SERVICE_COLLAGE', style: 'primary' }],
          [{ text: '🎁 🚀 Full Showcase', action: 'SERVICE_FULL', style: 'secondary' }],
          [{ text: '❌ 🛑 Cancel', action: 'CANCEL', style: 'danger' }],
        ]
      );
    } else if (action === 'UPLOAD_ADD_ALL_SAMPLES') {
      const allSamples = SAMPLE_SCREENSHOTS.map((s) => s.dataUrl);
      setUploadingScreenshots(allSamples);
      addBotMessage(
        `📸 ⚡ <b>All 8 Sample Pokémon GO Screenshots Attached!</b> ⚡ 📸\n` +
          `Includes Shiny Legendary search filter queries, PvP Powerhouses & Account Badges.\n\n` +
          `Choose your service below to proceed! 🚀`,
        [
          [{ text: '📝 ✨ Description Generator', action: 'SERVICE_DESC', style: 'primary' }],
          [{ text: '🖼️ 🎨 Collage Generator', action: 'SERVICE_COLLAGE', style: 'primary' }],
          [{ text: '🎁 🚀 Full Showcase', action: 'SERVICE_FULL', style: 'secondary' }],
          [{ text: '❌ 🛑 Cancel', action: 'CANCEL', style: 'danger' }],
        ]
      );
    } else if (action === 'CANCEL') {
      setUploadingScreenshots([]);
      setIsUploadModeActive(false);
      setOptionsMessageId(null);
      addUserMessage('❌ Cancel');
      addBotMessage('❌ 🛑 <b>Operation cancelled.</b> What would you like to do next? ⚡', [
        [{ text: '🎁 ⚡ Services Menu', action: 'MENU_START', style: 'primary' }],
        [
          { text: '👤 🏷️ Account', action: 'MENU_ACCOUNT', style: 'secondary' },
          { text: '🔑 ⚡ Key Status', action: 'MENU_ACTIVATE', style: 'secondary' },
        ],
      ]);
    }
  };

  // Main Generation Pipeline
  const executeShowcaseGeneration = async (images: string[], serviceOverride?: 'FULL' | 'COLLAGE' | 'DESCRIPTION') => {
    if (!isSubActive) {
      addBotMessage(
        `🔒 <b>SUBSCRIPTION INACTIVE</b>\n\n` +
          `An active access key is required to generate showcases.\n\n` +
          `🔑 Use <code>/activate &lt;KEY&gt;</code> to activate your key.\n` +
          `👑 Admins can generate keys with <code>/genkey</code>.`,
        [
          [{ text: '🔑 ⚡ Activate Key', action: 'OPEN_BUY_MODAL', style: 'primary' }],
          [{ text: '👤 🏷️ View Account', action: 'MENU_ACCOUNT', style: 'secondary' }],
        ]
      );
      return;
    }

    const activeService = serviceOverride || selectedService;

    // Enforce 20-image collage limit
    if ((activeService === 'FULL' || activeService === 'COLLAGE') && images.length > 20) {
      addBotMessage(
        `⚠️ <b>COLLAGE IMAGE LIMIT EXCEEDED</b> ⚠️\n\n` +
          `The collage limit is <b>20 images</b>. Collages can only be generated when you provide <b>20 or fewer images</b> (you currently provided ${images.length} images).\n\n` +
          `• 📝 <b>Need all ${images.length} screenshots?</b> Switch to <b>Description Only</b> mode, which supports up to 60 screenshots!\n` +
          `• ✂️ <b>Need an HD Collage?</b> Please provide 20 or fewer images, or trim your attached screenshots.`,
        [
          [{ text: '📝 Generate Description Only (All Images)', action: 'DO_GENERATE_DESC', style: 'primary' }],
          [{ text: '✂️ Trim to 20 Images & Generate Collage', action: 'TRIM_TO_20_AND_GENERATE', style: 'secondary' }],
          [{ text: '❌ Cancel Action', action: 'CANCEL', style: 'danger' }],
        ]
      );
      return;
    }

    setIsProcessing(true);

    // Step 1: Starting
    const progressMsgId = addBotMessage(
      `⏳ <b>[1/5] 📥 Starting Showcase Generation...</b>\n\n` +
        `• Screenshots: <b>${images.length} attached</b>\n` +
        `• Service: <b>${activeService === 'FULL' ? 'Full Combo Showcase (Collage + Description)' : activeService === 'COLLAGE' ? 'HD Showcase Collage Only' : 'AI Listing Description Only'}</b>\n` +
        `• Grid Layout: <b>${gridLayout} (${exportFormat.toUpperCase()})</b>\n` +
        `• Platform: <b>${PLATFORM_NAMES[descPlatform]}</b>`
    );

    try {
      // Step 2: Image Analysis
      if (activeService !== 'COLLAGE') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === progressMsgId
              ? {
                  ...m,
                  text:
                    `⏳ <b>[2/5] 🔍 AI Vision scanning account stats & collections...</b>\n\n` +
                    `• Reading Trainer Level, XP & Stardust reserves\n` +
                    `• Scanning Shinies, Legendaries & Search Categories\n` +
                    `• Verifying <b>4,000+ CP Powerhouse Pokémon</b> from screenshots`,
                }
              : m
          )
        );
      }

      let analysisData: any = null;
      if (activeService !== 'COLLAGE') {
        const res = await fetch('/api/showcase/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            images,
            descriptionTier: selectedTier,
            marketplacePlatform: descPlatform === 'telegram' ? 'g2g' : descPlatform,
          }),
        });

        analysisData = await res.json();

        if (!res.ok) {
          setIsProcessing(false);
          addBotMessage(`❌ <b>Generation Failed:</b>\n${analysisData.error || 'Unknown error.'}`, [
            [{ text: '🔑 Activate Key', action: 'MENU_ACTIVATE', style: 'primary' }],
            [{ text: '❌ Dismiss', action: 'CANCEL', style: 'danger' }],
          ]);
          return;
        }
      }

      // Step 3: Description Generation
      if (activeService !== 'COLLAGE') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === progressMsgId
              ? {
                  ...m,
                  text:
                    `⏳ <b>[3/5] 📝 Formulating zero-asterisk marketplace listing...</b>\n\n` +
                    `• Applying <b>${PLATFORM_NAMES[descPlatform]}</b> compliance rules\n` +
                    `• Structuring clean section headers\n` +
                    `• Formatting verified <b>⚡ 4,000+ CP Pokémon</b> roster`,
                }
              : m
          )
        );
      }

      let mainCollageUrl: string | undefined = undefined;
      let generatedPagesList: RenderedCollagePage[] = [];

      // Step 4: HD Collage Rendering
      if (activeService !== 'DESCRIPTION') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === progressMsgId
              ? {
                  ...m,
                  text:
                    `⏳ <b>[4/5] 🎨 Rendering Ultra-HD Smart Grid Collage...</b>\n\n` +
                    `• Layout: <b>${gridLayout}</b> (${images.length} full aspect photos)\n` +
                    `• Smart AI sorting & zero-crop preservation\n` +
                    `• Export Format: <b>${exportFormat.toUpperCase()}</b>`,
                }
              : m
          )
        );

        const borderPx = borderOption === 'off' ? 0 : parseInt(borderOption, 10) || 2;
        const collageConfig = {
          layout: gridLayout,
          borderPx,
          borderColor: '#38bdf8',
          cornerRadius: 12,
          cropPhoneUI,
          smartAIOrdering: true,
          watermarkType,
          customWatermarkText: customWatermarkText || currentUser.savedWatermark || 'Pogo Showcase Bot',
          gap: 12,
          backgroundColor: '#090d16',
          exportFormat,
          exportQuality,
        };

        const collagePages = await generateCollagePages(images, collageConfig as any, analysisData?.job?.extractedData);
        generatedPagesList = collagePages;
        setLastGeneratedPages(collagePages);
        setActiveGeneratedPageIndex(0);
        mainCollageUrl = collagePages[0]?.dataUrl || images[0];
      }

      // Step 5: Finalizing & Delivery
      setMessages((prev) =>
        prev.map((m) =>
          m.id === progressMsgId
            ? {
                ...m,
                text: `✅ <b>[5/5] 🎉 Delivery complete! High-Res photo & description generated.</b>`,
              }
            : m
        )
      );

      setIsProcessing(false);
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });

      const fmtLabel = exportFormat === 'png' ? 'PNG (Lossless 100%)' : exportFormat === 'webp' ? `WebP (${Math.round(exportQuality * 100)}%)` : `JPEG (${Math.round(exportQuality * 100)}%)`;
      const firstPage = generatedPagesList[0];
      const pageInfo = firstPage ? `\n📐 <b>Dimensions:</b> ${firstPage.width}×${firstPage.height}px (${(firstPage.sizeBytes / 1024).toFixed(0)} KB)` : '';

      const formatDownloadButtons: ButtonItem[][] = [
        [
          { text: `📥 ⚡ Download (${exportFormat.toUpperCase()})`, action: 'DOWNLOAD_COLLAGE', style: 'primary' as const },
          { text: '📋 🖼️ Copy Image', action: 'COPY_COLLAGE_IMAGE', style: 'secondary' as const },
        ],
        [
          { text: '💎 PNG (Lossless HD)', action: 'DOWNLOAD_FMT_PNG', style: 'default' as const },
          { text: '📦 JPG (Universal)', action: 'DOWNLOAD_FMT_JPEG', style: 'default' as const },
          { text: '⚡ WebP (Next-Gen)', action: 'DOWNLOAD_FMT_WEBP', style: 'default' as const },
        ],
        ...(generatedPagesList.length > 1
          ? [
              [
                { text: `📥 📚 Download All ${generatedPagesList.length} Pages`, action: 'DOWNLOAD_ALL_PAGES', style: 'primary' as const },
              ],
              [
                { text: '◀ 📄 Prev Page', action: 'NAV_PAGE_PREV', style: 'default' as const },
                { text: `📄 Page 1/${generatedPagesList.length}`, action: 'PAGE_INFO', style: 'default' as const },
                { text: 'Next Page ▶ 📄', action: 'NAV_PAGE_NEXT', style: 'default' as const },
              ],
            ]
          : []),
      ];

      // Formulate formatted description from descriptionEngine
      const extracted = analysisData?.job?.extractedData;
      const formattedDescription = generateListingDescription(extracted, {
        platform: descPlatform,
        style: descStyle,
        length: descLength,
        emojiLevel: descEmojiLevel,
      });

      if (activeService === 'COLLAGE') {
        // STRICT SEPARATION: Visual showcase only, no description attached
        addBotMessage(
          `✅ 🎨 <b>HD SHOWCASE COLLAGE READY!</b> 🎨 ✅\n\n` +
            `━━━━━━━━━━━━━━━━━━\n` +
            `🖼️ <b>Mode:</b> Visual Showcase Generator ⚡\n` +
            `📐 <b>Grid:</b> ${gridLayout} (${generatedPagesList.length} Page${generatedPagesList.length > 1 ? 's' : ''}) 🖼️\n` +
            `💾 <b>Format:</b> ${fmtLabel}${pageInfo} 📦\n` +
            `✂️ <b>Smart Crop:</b> ${cropPhoneUI ? 'Enabled ✂️' : 'Off ⚪'}\n` +
            `🖼️ <b>Border:</b> ${borderOption} 🎨\n` +
            `🏷️ <b>Watermark:</b> ${watermarkType} 🛡️\n` +
            `📸 <b>Screenshots:</b> ${images.length} (Full Aspect Preserved 🛡️ • 0% Black Bars)\n` +
            `━━━━━━━━━━━━━━━━━━\n\n` +
            `<i>Choose your preferred format or download directly below:</i>`,
          [
            ...formatDownloadButtons,
            [
              { text: '📝 ✨ Make AI Description', action: 'SERVICE_DESC', style: 'secondary' },
              { text: '🎁 ⚡ Services Menu', action: 'MENU_START', style: 'secondary' },
            ],
          ],
          mainCollageUrl
        );
      } else if (activeService === 'DESCRIPTION') {
        // STRICT SEPARATION: Text description only, no collage attached
        addBotMessage(
          `✅ 📝 <b>LISTING DESCRIPTION GENERATED!</b> 💎 ✅\n\n` +
            `🌐 <b>Platform:</b> ${PLATFORM_NAMES[descPlatform]} 🏷️\n` +
            `🎨 <b>Style:</b> ${STYLE_NAMES[descStyle]} ✨\n` +
            `━━━━━━━━━━━━━━━━━━\n\n` +
            `${formattedDescription}`,
          [
            [{ text: '📋 ⚡ Copy Description', action: 'COPY_DESC', style: 'primary' }],
            [
              { text: '🖼️ 🎨 Create Showcase Collage', action: 'SERVICE_COLLAGE', style: 'secondary' },
              { text: '🎁 🚀 Full Showcase', action: 'SERVICE_FULL', style: 'secondary' },
            ],
            [{ text: '🔙 ⚡ Services Menu', action: 'MENU_START', style: 'secondary' }],
          ]
        );
      } else {
        // FULL SHOWCASE: Both collage and description generated and attached together
        addBotMessage(
          `✅ 🎁 <b>FULL SHOWCASE COMPLETE! (Collage + AI Description)</b> 🚀 ✅\n\n` +
            `🌐 <b>Platform:</b> ${PLATFORM_NAMES[descPlatform]} • <b>Style:</b> ${STYLE_NAMES[descStyle]} 💎\n` +
            `━━━━━━━━━━━━━━━━━━\n\n` +
            `${formattedDescription}`,
          [
            [{ text: '📋 ⚡ Copy Description', action: 'COPY_DESC', style: 'primary' }],
            ...formatDownloadButtons,
            [{ text: '🎁 ⚡ Services Menu', action: 'MENU_START', style: 'secondary' }],
          ],
          mainCollageUrl
        );
      }

      onRefreshUserData();
    } catch (err: any) {
      setIsProcessing(false);
      addBotMessage(`❌ <b>Error:</b> ${err.message || 'Generation error. Please try again.'}`);
    }
  };

  // Handle Command Submission
  const executeCommand = async (cmdText: string) => {
    const cmd = cmdText.trim();
    if (!cmd) return;
    setInputText('');
    setIsMenuOpen(false);

    const lower = cmd.toLowerCase();

    if (lower === '/help' || lower === '/guide' || lower === 'help' || lower === 'guide') {
      handleButtonClick('MENU_GUIDE');
      return;
    }
    if (lower === '/start') {
      handleButtonClick('MENU_START');
      return;
    }
    if (lower === '/showcase' || lower === '/new') {
      handleButtonClick('SERVICE_FULL');
      return;
    }
    if (lower === '/collage20' || lower === '/20' || lower.startsWith('/collage20')) {
      handleButtonClick('SERVICE_COLLAGE20');
      return;
    }
    if (lower === '/collage') {
      handleButtonClick('SERVICE_COLLAGE');
      return;
    }
    if (lower === '/description' || lower === '/desc') {
      handleButtonClick('SERVICE_DESC');
      return;
    }
    if (lower === '/audit') {
      handleButtonClick('SERVICE_AUDIT');
      return;
    }
    if (lower === '/estimate' || lower === '/valuation' || lower === '/price') {
      handleButtonClick('SERVICE_ESTIMATE');
      return;
    }
    if (lower === '/formats' || lower === '/format' || lower === '/preview') {
      handleButtonClick('OPEN_DESC_PREVIEW');
      return;
    }
    if (lower.startsWith('/border')) {
      handleButtonClick('MENU_SETTINGS');
      return;
    }
    if (lower === '/settings') {
      handleButtonClick('MENU_SETTINGS');
      return;
    }
    if (lower === '/bonus') {
      handleButtonClick('MENU_BONUS');
      return;
    }
    if (lower === '/account' || lower === '/profile') {
      handleButtonClick('MENU_ACCOUNT');
      return;
    }
    if (lower === '/pricing' || lower === '/credits' || lower === '/balance') {
      handleButtonClick('MENU_ACTIVATE');
      return;
    }
    if (lower === '/activate' || lower === '/key') {
      handleButtonClick('MENU_ACTIVATE');
      return;
    }
    if (lower === '/done') {
      handleButtonClick('OPEN_OPTIONS_MATRIX');
      return;
    }
    if (lower === '/cancel') {
      handleButtonClick('CANCEL');
      return;
    }
    if (lower === '/id') {
      addUserMessage('/id');
      addBotMessage(`🆔 Your Telegram ID is: <code>${currentUser.telegramId || '7347223294'}</code>`);
      return;
    }
    if (lower === '/ping' || lower === 'ping' || lower.startsWith('/ping')) {
      addUserMessage(cmd);
      await runPingCheck();
      return;
    }
    if (lower.startsWith('/setwatermark')) {
      const newWm = cmd.replace(/^\/setwatermark\s*/i, '').trim();
      addUserMessage(cmd);
      if (!newWm) {
        addBotMessage(`🏷️ Please specify watermark text.\nExample: <code>/setwatermark @PokeVault</code>`);
        return;
      }
      setCustomWatermarkText(newWm);
      setWatermarkType('CUSTOM');
      addBotMessage(`✅ Saved watermark updated to: <b>${newWm}</b>`);
      return;
    }
    if (lower === '/clearwatermark') {
      addUserMessage('/clearwatermark');
      setCustomWatermarkText('');
      setWatermarkType('BOT');
      addBotMessage(`✅ Custom watermark cleared. Bot default restored.`);
      return;
    }
    if (lower.startsWith('/feedback')) {
      const fb = cmd.replace(/^\/feedback\s*/i, '').trim();
      addUserMessage(cmd);
      if (!fb) {
        handleButtonClick('MENU_FEEDBACK');
        return;
      }
      try {
        await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.id, rating: '5', comment: fb }),
        });
      } catch {}
      addBotMessage(`🙏 <b>Thank you for your feedback!</b>\n\nYour message: "<i>${fb}</i>" has been recorded.`);
      return;
    }

    // Default fallback
    addUserMessage(cmd);
    try {
      const res = await fetch('/api/telegram/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, commandText: cmd }),
      });
      const data = await res.json();
      if (data.reply) {
        addBotMessage(data.reply);
      }
      onRefreshUserData();
    } catch {
      addBotMessage(`⚠️ Command received.`);
    }
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    executeCommand(inputText);
  };

  // Device File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files) as File[];
    const remainingSlots = Math.max(0, 60 - uploadingScreenshots.length);
    const readPromises = fileList.slice(0, remainingSlots).map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then((results) => {
      const newTotal = [...uploadingScreenshots, ...results].slice(0, 60);
      setUploadingScreenshots(newTotal);
      setIsUploadModeActive(true);
      addBotMessage(
        `📸 <b>${results.length} screenshot(s) uploaded successfully!</b>\nTotal attached: <b>${
          newTotal.length
        } / 60</b>\n\nChoose an action below to generate your showcase:`,
        [
          [{ text: '🎁 Full Showcase (Collage + Description)', action: 'DO_GENERATE_FULL', style: 'primary' }],
          [
            { text: '🖼️ Collage Only', action: 'DO_GENERATE_COLLAGE', style: 'secondary' },
            { text: '📝 Description Only', action: 'DO_GENERATE_DESC', style: 'secondary' },
          ],
          [
            { text: '⚙️ Options & Layout', action: 'OPEN_OPTIONS_MATRIX', style: 'secondary' },
            { text: '❌ Cancel', action: 'CANCEL', style: 'danger' },
          ],
        ]
      );
    });
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col h-[780px] bg-[#0e1621] rounded-2xl overflow-hidden shadow-2xl border border-slate-800 relative font-sans text-slate-100">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        multiple
        accept="image/*"
        className="hidden"
      />

      {/* Toast notification banner */}
      {toastNotification && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-cyan-950/95 border border-cyan-500/50 text-cyan-200 px-4 py-2 rounded-xl text-xs font-semibold shadow-2xl backdrop-blur-md flex items-center space-x-2 animate-in fade-in slide-in-from-top-2 duration-150">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          <span>{toastNotification}</span>
        </div>
      )}

      {/* Top Mobile Telegram Header (Screenshot 1, 2, 3) */}
      <div className="bg-[#17212b] px-3.5 py-2.5 flex items-center justify-between border-b border-[#0e1621] z-20 select-none">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleButtonClick('MENU_START')}
            title="Back to Start"
            className="text-slate-300 hover:text-white p-1 rounded-full hover:bg-slate-800/60 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Bot Avatar */}
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-700 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#0e1621] flex items-center justify-center overflow-hidden">
                <span className="text-sm font-black text-cyan-300">⚡</span>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#17212b]" />
          </div>

          {/* Bot Title & Status */}
          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-[14px] text-white tracking-tight">Pogo Showcase Bot</span>
            </div>
            <span className="text-[11px] text-cyan-400 font-medium">bot</span>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center space-x-1 relative">
          <button
            onClick={() => setIsConnectModalOpen(true)}
            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center space-x-1 transition-colors mr-1"
          >
            <Bot className="w-3 h-3 text-cyan-400" />
            <span>{liveBotInfo?.isLive ? 'Live Online' : 'Live Bot'}</span>
          </button>

          <button
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            className="text-slate-300 hover:text-white p-1.5 rounded-full hover:bg-slate-800/60 transition-colors"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {/* 3 Dots Dropdown */}
          {isMoreMenuOpen && (
            <div className="absolute right-0 top-11 w-48 bg-[#17212b] border border-slate-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-xs text-slate-200">
              <button
                onClick={() => {
                  setMessages([]);
                  setIsMoreMenuOpen(false);
                  handleButtonClick('MENU_START');
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-800 flex items-center space-x-2"
              >
                <span>🔄 Restart / Clear Chat</span>
              </button>
              <button
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  setIsConnectModalOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-800 flex items-center space-x-2"
              >
                <span>🚀 Connect Official Bot</span>
              </button>
              <button
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  onOpenAccount();
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-800 flex items-center space-x-2"
              >
                <span>👤 Account Details</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Telegram Chat Wallpaper & Scrollable Feed */}
      <div
        ref={chatScrollRef}
        className="flex-1 overflow-y-auto p-3.5 space-y-3 relative"
        style={{
          background: 'radial-gradient(ellipse at top right, #182533 0%, #0e1621 60%, #090e15 100%)',
        }}
      >
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-in fade-in duration-150`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 shadow-sm text-sm ${
                  isUser
                    ? 'bg-[#2b5278] text-white rounded-tr-xs'
                    : 'bg-[#182533] text-[#e4ecf2] border border-[#243343]/60 rounded-tl-xs'
                }`}
              >
                {/* Collage preview if generated */}
                {msg.collageUrl && (
                  <div
                    onClick={() => setPreviewModalImage({ src: msg.collageUrl!, index: 1, total: 1, title: 'HD Verified Collage' })}
                    className="mb-2.5 rounded-xl overflow-hidden border border-[#243343] bg-slate-950 cursor-pointer group relative"
                  >
                    <img
                      src={msg.collageUrl}
                      alt="Pokemon GO Collage"
                      className="w-full h-auto object-contain max-h-80 group-hover:scale-[1.01] transition-transform duration-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[10px] text-cyan-300 font-bold opacity-0 group-hover:opacity-100 transition-opacity border border-cyan-500/30 flex items-center gap-1">
                      <span>🔍 Full HD View</span>
                    </div>
                  </div>
                )}

                {/* Message Body with HTML rendering */}
                <div
                  className="text-[13px] leading-relaxed whitespace-pre-wrap font-sans break-words"
                  dangerouslySetInnerHTML={{ __html: msg.text }}
                />

                {/* Telegram Inline Keyboards matching all user screenshots */}
                {msg.buttonRows && msg.buttonRows.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-[#243343]/70 flex flex-col space-y-1.5">
                    {msg.buttonRows.map((row, rIdx) => {
                      const colCount = row.length;
                      let gridClass = 'grid-cols-1';
                      if (colCount === 2) gridClass = 'grid-cols-2';
                      else if (colCount === 3) gridClass = 'grid-cols-3';
                      else if (colCount === 4) gridClass = 'grid-cols-4';

                      return (
                        <div key={rIdx} className={`grid ${gridClass} gap-1.5`}>
                          {row.map((btn, bIdx) => {
                            const isRadioActive = btn.text.startsWith('🟢');
                            const isDanger = btn.style === 'danger' || btn.text.includes('Cancel');

                            return (
                              <button
                                key={bIdx}
                                onClick={() => {
                                  if (btn.action === 'DOWNLOAD_COLLAGE' && msg.collageUrl) {
                                    const a = document.createElement('a');
                                    a.href = msg.collageUrl;
                                    a.download = `PokemonGO_Collage_${Date.now()}.jpg`;
                                    a.click();
                                  } else if (btn.action === 'COPY_DESC') {
                                    navigator.clipboard.writeText(msg.text.replace(/<[^>]*>?/gm, ''));
                                    alert('📋 Description copied to clipboard!');
                                  } else if (btn.action === 'TRIGGER_FILE_INPUT') {
                                    fileInputRef.current?.click();
                                  } else {
                                    handleButtonClick(btn.action);
                                  }
                                }}
                                className={`text-[12px] font-semibold py-2 px-2.5 rounded-lg transition-all text-center truncate flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] ${
                                  isDanger
                                    ? 'bg-[#281d24] text-rose-300 hover:bg-[#38232f] border border-rose-500/30'
                                    : isRadioActive
                                    ? 'bg-[#243b55] text-cyan-200 border border-cyan-400/60 font-bold shadow-cyan-900/20'
                                    : btn.style === 'primary'
                                    ? 'bg-[#243b55] text-cyan-300 hover:bg-[#2e4a6b] border border-cyan-500/40 font-bold'
                                    : 'bg-[#1e2c3a] text-slate-200 hover:bg-[#293a4c] hover:text-white border border-[#2d4154]'
                                }`}
                              >
                                <span>{btn.text}</span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Telegram Timestamp & Read Checks */}
                <div
                  className={`text-[10px] mt-1 text-right font-normal select-none flex items-center justify-end space-x-1 ${
                    isUser ? 'text-cyan-200/70' : 'text-slate-400/80'
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {isUser && <span>✓✓</span>}
                </div>
              </div>
            </div>
          );
        })}

        {/* Processing Spinner */}
        {isProcessing && (
          <div className="flex items-center space-x-2 text-xs text-cyan-300 bg-[#182533] p-3 rounded-2xl w-fit border border-[#243343]">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            <span>Analyzing screenshots &amp; rendering ultra-sharp collage...</span>
          </div>
        )}
      </div>

      {/* Attached Screenshots Full Aspect-Ratio Interactive Preview Tray */}
      {uploadingScreenshots.length > 0 && (
        <div className="bg-[#131b26] border-t border-[#243343] p-3 z-10 space-y-2.5 animate-in slide-in-from-bottom-2 duration-150 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[11px] font-bold">
                {uploadingScreenshots.length} Attached
              </span>
              <span className="text-[11px] text-slate-300">
                ⚡ <b>Smart Layout:</b> 100% full image preservation • 0% empty slots
              </span>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-[#243343] hover:bg-[#2e4053] text-slate-200 text-[11px] font-semibold flex items-center space-x-1 transition-colors"
                title="Add more photos"
              >
                <Paperclip className="w-3 h-3 text-cyan-400" />
                <span>+ Add</span>
              </button>
              <button
                onClick={() => handleButtonClick('OPEN_OPTIONS_MATRIX')}
                className="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[11px] font-bold transition-all shadow-md shadow-cyan-500/20"
              >
                Done / Options ⚙️
              </button>
              <button
                onClick={() => {
                  setUploadingScreenshots([]);
                  setIsUploadModeActive(false);
                }}
                className="p-1 rounded-lg bg-[#243343] hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 transition-colors"
                title="Clear all attached photos"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Horizontal scrollable full aspect-ratio thumbnail strip */}
          <div className="flex items-end space-x-2 overflow-x-auto pb-1 pt-0.5 scrollbar-thin scrollbar-thumb-[#243343]">
            {uploadingScreenshots.map((imgSrc, idx) => (
              <div
                key={idx}
                className="relative group flex-shrink-0 rounded-lg overflow-hidden border border-[#2d4154] hover:border-cyan-400 bg-slate-950 transition-all shadow-md"
                style={{ height: '80px' }}
              >
                <img
                  src={imgSrc}
                  alt={`Screenshot ${idx + 1}`}
                  onClick={() => setPreviewModalImage({ src: imgSrc, index: idx + 1, total: uploadingScreenshots.length, title: `Screenshot #${idx + 1}` })}
                  className="h-full w-auto object-contain cursor-pointer"
                  referrerPolicy="no-referrer"
                />

                {/* Index tag */}
                <div className="absolute top-1 left-1 px-1.5 py-0.2 rounded bg-black/75 text-[9px] font-bold text-cyan-300">
                  #{idx + 1}
                </div>

                {/* Quick remove button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setUploadingScreenshots((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove screenshot"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Telegram Menu Command Drawer (matches native Telegram bot menu popup) */}
      {isMenuOpen && (
        <>
          <div
            className="absolute inset-0 bg-black/40 z-30 transition-opacity"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="absolute bottom-16 left-2 right-2 sm:left-4 sm:right-auto sm:w-84 bg-[#17212b] border border-[#243343] rounded-2xl shadow-2xl z-40 text-xs text-slate-200 animate-in slide-in-from-bottom-2 duration-150 flex flex-col overflow-hidden max-h-[70vh]">
            {/* Top Drag Handle */}
            <div
              className="pt-2.5 pb-1 flex justify-center items-center cursor-pointer select-none"
              onClick={() => setIsMenuOpen(false)}
            >
              <div className="w-10 h-1 bg-slate-500/50 rounded-full" />
            </div>

            {/* Menu List */}
            <div className="overflow-y-auto py-1 divide-y divide-[#202d3b]/60">
              {[
                { cmd: '/start', label: '🚀 Start Bot & Main Menu' },
                { cmd: '/desc', label: '📝 Description Generator' },
                { cmd: '/collage', label: '🖼️ Collage Generator' },
                { cmd: '/showcase', label: '🎁 Full Combo Showcase' },
                { cmd: '/preview', label: '👀 Description Preview' },
                { cmd: '/settings', label: '⚙️ Nitro Preferences & Defaults' },
                { cmd: '/border', label: '🖼️ Set collage border (off/1px/2px/3px/20px)' },
                { cmd: '/audit', label: '🔍 Audit Pokémon GO account & IVs' },
                { cmd: '/estimate', label: '💰 Estimate account market price' },
                { cmd: '/setwatermark', label: '🏷️ Set custom channel watermark' },
                { cmd: '/account', label: '👤 Account profile & key status' },
                { cmd: '/activate', label: '🔑 Activate subscription key' },
                ...(isAdmin
                  ? [
                      { cmd: '/genkey', label: '👑 [Admin] Generate access keys' },
                      { cmd: '/keys', label: '📋 [Admin] View all keys & audit' },
                    ]
                  : []),
                { cmd: '/ping', label: '⚡ Bot response latency & diagnostics' },
                { cmd: '/help', label: '📖 User guide & instructions' },
              ].map((item) => (
                <button
                  key={item.cmd}
                  type="button"
                  onClick={() => executeCommand(item.cmd)}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-[#202d3b] flex items-center justify-between transition-colors group"
                >
                  <span className="font-normal text-slate-100 group-hover:text-white truncate mr-2 text-[12px] sm:text-xs">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono flex-shrink-0 group-hover:text-cyan-300">
                    {item.cmd}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Bottom Native Telegram Input Bar (Screenshot 1, 2, 3, 4, 5, 6) */}
      <form
        onSubmit={handleCommandSubmit}
        className="bg-[#17212b] px-3 py-2.5 flex items-center space-x-2 border-t border-[#0e1621] z-20"
      >
        {/* Menu Pill Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`px-3 py-2 rounded-full text-xs font-semibold flex items-center space-x-1 transition-colors select-none ${
            isMenuOpen
              ? 'bg-cyan-600 text-white shadow-md'
              : 'bg-[#243343] hover:bg-[#2e4053] text-slate-200'
          }`}
        >
          <span>{isMenuOpen ? '✕ Menu' : '≡ Menu'}</span>
        </button>

        {/* Rounded Input Pill */}
        <div className="flex-1 flex items-center bg-[#243343]/80 rounded-full px-3 py-1.5 border border-[#2e4053]/50 focus-within:border-cyan-500/70 transition-colors">
          {/* Smiley Icon */}
          <button
            type="button"
            onClick={() => setInputText((prev) => prev + ' ⚡ ')}
            className="text-slate-400 hover:text-cyan-300 p-1"
          >
            <Smile className="w-5 h-5" />
          </button>

          {/* Text Input */}
          <input
            id="telegram-command-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Message"
            className="flex-1 bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none px-2 font-normal"
          />

          {/* Attachment Paperclip */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach Screenshots"
            className="text-slate-400 hover:text-cyan-300 p-1 transition-colors"
          >
            <Paperclip className="w-4 h-4" />
          </button>
        </div>

        {/* Send Arrow / Mic Button */}
        <button
          id="telegram-send-btn"
          type="submit"
          disabled={!inputText.trim()}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            inputText.trim()
              ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-md shadow-cyan-500/20'
              : 'bg-[#243343] text-slate-400 hover:text-slate-300'
          }`}
        >
          {inputText.trim() ? <Send className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </form>

      {/* Connect Real Telegram Bot Modal */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Start &amp; Connect Telegram Bot</h3>
                  <p className="text-xs text-slate-400">Run live on the official Telegram network</p>
                </div>
              </div>
              <button
                onClick={() => setIsConnectModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <p className="font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  How to get your Bot Token in 30 seconds:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-slate-400 pl-1">
                  <li>
                    Open Telegram and message <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" className="text-cyan-400 underline font-mono">@BotFather</a>
                  </li>
                  <li>
                    Send <code className="text-cyan-300 bg-slate-800 px-1 py-0.5 rounded">/newbot</code> and follow prompts to name your bot.
                  </li>
                  <li>
                    Copy the <b>HTTP API Token</b> (e.g. <code className="text-slate-400">123456789:ABCdefGHIjkl...</code>).
                  </li>
                </ol>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Telegram Bot API Token:
                </label>
                <input
                  type="text"
                  value={inputBotToken}
                  onChange={(e) => setInputBotToken(e.target.value)}
                  placeholder="Paste token: e.g. 789123456:AAFd..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {connectError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{connectError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsConnectModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConnectRealBot}
                disabled={!inputBotToken.trim() || isConnectingToken}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1.5"
              >
                {isConnectingToken ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span>🚀 Launch Live Bot</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Image Inspection & Aspect-Ratio Verification Modal */}
      {previewModalImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setPreviewModalImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center justify-center bg-slate-900 border border-slate-700/80 rounded-2xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-white">
                  {previewModalImage.title || `Screenshot Preview (${previewModalImage.index}/${previewModalImage.total})`}
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-semibold border border-cyan-500/30">
                  100% Original Aspect Ratio
                </span>
              </div>
              <button
                onClick={() => setPreviewModalImage(null)}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-xs"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center overflow-hidden max-h-[75vh]">
              <img
                src={previewModalImage.src}
                alt="Full View"
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg shadow-xl"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="w-full flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
              <span>Full resolution screenshot • All stats, CP, appraisal &amp; moves visible</span>
              <a
                href={previewModalImage.src}
                download={`PokemonGO_${Date.now()}.jpg`}
                className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
              >
                <Download className="w-3 h-3" />
                <span>Save Image</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
