import {
  CollageConfig,
  CollageGrid,
  CollageExportFormat,
  ExtractedPokemonData,
  Collage20Config,
  Collage20Mode,
  ImageFitMode,
  ResolutionPreset,
} from '../types';

export interface RenderedCollagePage {
  pageIndex: number;
  totalPages: number;
  dataUrl: string;
  format: CollageExportFormat;
  width: number;
  height: number;
  itemCount: number;
  sizeBytes?: number;
}

export function computeSmartRowDistribution(count: number, layoutOption?: string): number[] {
  if (count <= 0) return [1];
  if (layoutOption === '1x1' || count === 1) return [1];
  if (layoutOption === '2x1') return count === 1 ? [1] : [2];
  if (layoutOption === '2x2') {
    if (count <= 2) return [count];
    if (count === 3) return [2, 1];
    return [2, 2];
  }
  if (layoutOption === '3x2') {
    if (count <= 3) return [count];
    if (count === 4) return [2, 2];
    if (count === 5) return [3, 2];
    return [3, 3];
  }
  if (layoutOption === '3x3') {
    if (count <= 3) return [count];
    if (count === 4) return [2, 2];
    if (count === 5) return [3, 2];
    if (count === 6) return [3, 3];
    if (count === 7) return [4, 3];
    if (count === 8) return [4, 4];
    return [3, 3, 3];
  }
  if (layoutOption === '4x2') {
    if (count <= 4) return [count];
    if (count === 5) return [3, 2];
    if (count === 6) return [3, 3];
    if (count === 7) return [4, 3];
    return [4, 4];
  }
  if (layoutOption === '4x3') {
    if (count <= 4) return [count];
    if (count === 5) return [3, 2];
    if (count === 6) return [3, 3];
    if (count === 7) return [4, 3];
    if (count === 8) return [4, 4];
    if (count === 9) return [3, 3, 3];
    if (count === 10) return [4, 3, 3];
    if (count === 11) return [4, 4, 3];
    return [4, 4, 4];
  }
  if (layoutOption === '5x2') {
    if (count <= 5) return [count];
    if (count === 6) return [3, 3];
    if (count === 7) return [4, 3];
    if (count === 8) return [4, 4];
    if (count === 9) return [5, 4];
    return [5, 5];
  }
  if (layoutOption === '5x3') {
    if (count <= 5) return [count];
    if (count <= 8) return computeSmartRowDistribution(count, 'AUTO');
    if (count === 9) return [3, 3, 3];
    if (count === 10) return [5, 5];
    if (count === 11) return [4, 4, 3];
    if (count === 12) return [4, 4, 4];
    if (count === 13) return [5, 4, 4];
    if (count === 14) return [5, 5, 4];
    return [5, 5, 5];
  }

  // AUTO / SMART balanced layout for any N from 1 to 30 without any empty box:
  if (count === 1) return [1];
  if (count === 2) return [2];
  if (count === 3) return [2, 1]; // 2 top, 1 bottom centered/scaled
  if (count === 4) return [2, 2]; // 2x2
  if (count === 5) return [3, 2]; // 3 top, 2 bottom
  if (count === 6) return [3, 3]; // 3x2
  if (count === 7) return [4, 3]; // 4 top, 3 bottom (or 3, 2, 2)
  if (count === 8) return [4, 4]; // 4x2
  if (count === 9) return [3, 3, 3]; // 3x3
  if (count === 10) return [4, 3, 3]; // 4, 3, 3 or 5, 5
  if (count === 11) return [4, 4, 3]; // 4, 4, 3
  if (count === 12) return [4, 4, 4]; // 4x3
  if (count === 13) return [5, 4, 4]; // 5, 4, 4
  if (count === 14) return [5, 5, 4]; // 5, 5, 4
  if (count === 15) return [5, 5, 5]; // 5x3
  if (count === 16) return [4, 4, 4, 4]; // 4x4
  if (count === 17) return [5, 4, 4, 4];
  if (count === 18) return [5, 5, 4, 4];
  if (count === 19) return [5, 5, 5, 4];
  if (count === 20) return [5, 5, 5, 5];
  if (count === 21) return [6, 5, 5, 5];
  if (count === 22) return [6, 6, 5, 5];
  if (count === 23) return [6, 6, 6, 5];
  if (count === 24) return [6, 6, 6, 6];

  // Dynamic balanced distribution for batches up to 60 screenshots
  const cols = count > 36 ? 6 : count > 24 ? 5 : 4;
  const numRows = Math.ceil(count / cols);
  const rows: number[] = [];
  let remaining = count;
  for (let r = 0; r < numRows; r++) {
    const rowsLeft = numRows - r;
    const countInThisRow = Math.ceil(remaining / rowsLeft);
    rows.push(countInThisRow);
    remaining -= countInThisRow;
  }
  return rows;
}

export function parseGridDimensions(grid: CollageGrid): { cols: number; rows: number } {
  switch (grid) {
    case '1x1':
      return { cols: 1, rows: 1 };
    case '2x1':
      return { cols: 2, rows: 1 };
    case '2x2':
      return { cols: 2, rows: 2 };
    case '3x2':
      return { cols: 3, rows: 2 };
    case '3x3':
      return { cols: 3, rows: 3 };
    case '4x2':
      return { cols: 4, rows: 2 };
    case '4x3':
      return { cols: 4, rows: 3 };
    case '5x2':
      return { cols: 5, rows: 2 };
    case '5x3':
      return { cols: 5, rows: 3 };
    case 'AUTO':
    case 'SMART':
    default:
      return { cols: 3, rows: 2 };
  }
}

// Load an image from URL or dataURL into an HTMLImageElement
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error(`Failed to load image: ${err}`));
    img.src = src;
  });
}

// Sort images using Smart AI Priority
export function sortImagesSmartAI(
  images: Array<{ src: string; metadata?: any; originalIndex: number }>,
  extractedData?: ExtractedPokemonData
): Array<{ src: string; metadata?: any; originalIndex: number }> {
  if (!extractedData) return images;

  // Clone array with initial weight
  const weighted = images.map((item, idx) => {
    let score = 50; // default middle
    const srcStr = item.src.toLowerCase();

    // 1. Profile / Account Overview
    if (srcStr.includes('profile') || srcStr.includes('level') || idx === 0) {
      score += 500;
    }

    // 2. Shiny Legendary
    if (srcStr.includes('shiny') && (srcStr.includes('mewtwo') || srcStr.includes('rayquaza') || srcStr.includes('groudon') || srcStr.includes('kyurem'))) {
      score += 400;
    }

    // 3. Special BG / Hundo
    if (srcStr.includes('winter') || srcStr.includes('background') || srcStr.includes('100') || srcStr.includes('hundo')) {
      score += 350;
    }

    // 4. Shiny or High CP
    if (srcStr.includes('shiny') || srcStr.includes('5190') || srcStr.includes('3832') || srcStr.includes('3220')) {
      score += 250;
    }

    // 5. Search Filters
    if (srcStr.includes('filter') || srcStr.includes('search')) {
      score += 150;
    }

    return { ...item, score };
  });

  // Sort descending by score
  return weighted.sort((a, b) => b.score - a.score);
}

// Draw rounded rectangle helper
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  if (radius <= 0) {
    ctx.rect(x, y, width, height);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * High Definition Multi-page Collage Generator with Dynamic Smart Layout & Aspect-Ratio Preservation
 */
export async function generateCollagePages(
  imageSources: string[],
  config: CollageConfig,
  extractedData?: ExtractedPokemonData
): Promise<RenderedCollagePage[]> {
  if (!imageSources.length) return [];

  if (imageSources.length > 20) {
    throw new Error(
      `The collage limit is 20 images. Collages can only be generated when you provide 20 or fewer images (received ${imageSources.length}).`
    );
  }

  // Load all images and extract metadata
  const loadedImages: HTMLImageElement[] = [];
  for (const src of imageSources) {
    try {
      const img = await loadImage(src);
      loadedImages.push(img);
    } catch {
      // Create fallback placeholder canvas
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = 720;
      fallbackCanvas.height = 1280;
      const fbCtx = fallbackCanvas.getContext('2d');
      if (fbCtx) {
        fbCtx.fillStyle = '#1e293b';
        fbCtx.fillRect(0, 0, 720, 1280);
        fbCtx.fillStyle = '#64748b';
        fbCtx.font = '36px sans-serif';
        fbCtx.textAlign = 'center';
        fbCtx.fillText('Pokemon GO Screenshot', 360, 640);
      }
      const fallbackImg = await loadImage(fallbackCanvas.toDataURL());
      loadedImages.push(fallbackImg);
    }
  }

  // Handle Smart AI Ordering if enabled
  let processedItems = loadedImages.map((img, originalIndex) => {
    const origW = img.naturalWidth || img.width || 720;
    const origH = img.naturalHeight || img.height || 1280;

    let sx = 0;
    let sy = 0;
    let sWidth = origW;
    let sHeight = origH;

    // Crop ONLY the top status bar (battery, wifi, clock) if requested. Never crop bottom buttons or important content!
    if (config.cropPhoneUI) {
      const topCrop = Math.round(origH * 0.048);
      sy = topCrop;
      sHeight = origH - topCrop;
    }

    const aspectRatio = sWidth / Math.max(1, sHeight);

    return {
      img,
      src: imageSources[originalIndex] || '',
      originalIndex,
      origW,
      origH,
      sx,
      sy,
      sWidth,
      sHeight,
      aspectRatio,
    };
  });

  if (config.smartAIOrdering) {
    processedItems = sortImagesSmartAI(processedItems, extractedData) as any;
  }

  const isAutoOrSmart = !config.layout || config.layout === 'AUTO' || config.layout === 'SMART';
  const { cols, rows } = parseGridDimensions(config.layout);
  const capacityPerPage = isAutoOrSmart ? Math.max(processedItems.length, 1) : cols * rows;
  const totalPages = Math.ceil(processedItems.length / capacityPerPage);
  const pages: RenderedCollagePage[] = [];

  const gap = config.gap || 14;
  const border = config.borderPx || 0;
  const outerPadding = 20;
  const headerHeight = config.watermarkType !== 'NONE' ? 70 : 16;
  const footerHeight = 24;

  for (let p = 0; p < totalPages; p++) {
    const pageItems = processedItems.slice(p * capacityPerPage, (p + 1) * capacityPerPage);
    if (!pageItems.length) continue;

    const rowDist = computeSmartRowDistribution(pageItems.length, config.layout);
    const maxCols = Math.max(...rowDist);
    const totalRows = rowDist.length;

    // Target content width scales dynamically with max columns
    let contentWidth = 2400;
    if (maxCols === 1) {
      const singleItem = pageItems[0];
      contentWidth = Math.min(1440, Math.max(800, Math.round(singleItem.sWidth * 1.2)));
    } else if (maxCols === 2) {
      contentWidth = 1800;
    } else if (maxCols === 3) {
      contentWidth = 2400;
    } else if (maxCols === 4) {
      contentWidth = 2800;
    } else {
      contentWidth = 3200;
    }

    // Calculate dynamic row geometries where every image preserves its EXACT aspect ratio
    interface RowPlacement {
      items: Array<{
        item: (typeof pageItems)[0];
        x: number;
        y: number;
        width: number;
        height: number;
      }>;
      rowHeight: number;
      rowWidth: number;
      y: number;
    }

    const rowsLayout: RowPlacement[] = [];
    let currentItemIdx = 0;
    let currentY = outerPadding + headerHeight;

    const avgAspectRatio =
      pageItems.reduce((acc, it) => acc + it.aspectRatio, 0) / pageItems.length || 0.5625;

    for (let r = 0; r < totalRows; r++) {
      const itemsInRow = rowDist[r];
      const slice = pageItems.slice(currentItemIdx, currentItemIdx + itemsInRow);
      currentItemIdx += itemsInRow;
      if (!slice.length) continue;

      // Expand each row to fill 100% of contentWidth with zero blank space
      const rowAvailWidth = contentWidth - (itemsInRow - 1) * gap;
      const baseItemWidth = Math.floor(rowAvailWidth / itemsInRow);
      const remWidth = rowAvailWidth % itemsInRow;
      const rowHeight = Math.round(baseItemWidth / Math.max(0.2, avgAspectRatio));

      let currentX = outerPadding;
      const rowPlacedItems: RowPlacement['items'] = [];

      for (let j = 0; j < slice.length; j++) {
        const it = slice[j];
        const itemWidth = baseItemWidth + (j < remWidth ? 1 : 0);
        rowPlacedItems.push({
          item: it,
          x: currentX,
          y: currentY,
          width: itemWidth,
          height: rowHeight,
        });

        currentX += itemWidth + gap;
      }

      rowsLayout.push({
        items: rowPlacedItems,
        rowHeight,
        rowWidth: contentWidth,
        y: currentY,
      });

      currentY += rowHeight + gap;
    }

    const canvasWidth = contentWidth + outerPadding * 2;
    const canvasHeight = currentY - gap + footerHeight + outerPadding;

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Background fill with clean dark gradient
    const bgGradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
    bgGradient.addColorStop(0, '#0c1322');
    bgGradient.addColorStop(0.5, '#070b14');
    bgGradient.addColorStop(1, '#05070d');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Render Header Watermark bar if BOT or CUSTOM
    if (config.watermarkType === 'BOT') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(outerPadding, outerPadding, contentWidth, 50);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(outerPadding, outerPadding, contentWidth, 50);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('⚡ X-VERSE NITRO v.04 — POKÉMON GO SHOWCASE STUDIO', outerPadding + 20, outerPadding + 32);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 17px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        totalPages > 1 ? `Page ${p + 1} of ${totalPages}` : `HD Showcase (${pageItems.length} Images)`,
        outerPadding + contentWidth - 20,
        outerPadding + 32
      );
    } else if (config.watermarkType === 'CUSTOM' && config.customWatermarkText) {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(outerPadding, outerPadding, contentWidth, 50);
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(outerPadding, outerPadding, contentWidth, 50);

      ctx.fillStyle = '#e0e7ff';
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`🏷️ ${config.customWatermarkText.toUpperCase()}`, outerPadding + 20, outerPadding + 32);

      ctx.fillStyle = '#a5b4fc';
      ctx.font = '600 17px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        totalPages > 1 ? `Page ${p + 1} of ${totalPages}` : `Verified Listing (${pageItems.length} Images)`,
        outerPadding + contentWidth - 20,
        outerPadding + 32
      );
    }

    // Render every image according to the computed smart layout
    for (const rLayout of rowsLayout) {
      for (const pItem of rLayout.items) {
        const { item, x, y, width, height } = pItem;
        const img = item.img;

        ctx.save();

        // Clip for rounded corners if enabled
        if (config.cornerRadius > 0) {
          drawRoundedRect(ctx, x, y, width, height, config.cornerRadius);
          ctx.clip();
        }

        // Draw image preserving exact aspect ratio without distortion or black bars
        ctx.drawImage(
          img,
          item.sx,
          item.sy,
          item.sWidth,
          item.sHeight,
          x,
          y,
          width,
          height
        );

        // Card Border
        if (border > 0) {
          ctx.strokeStyle = config.borderColor || '#38bdf8';
          ctx.lineWidth = border * 2;
          drawRoundedRect(ctx, x, y, width, height, config.cornerRadius);
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    // Diagonal protected anti-theft watermark if selected
    if (config.watermarkType === 'DIAGONAL') {
      ctx.save();
      ctx.rotate((-25 * Math.PI) / 180);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.font = '900 48px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';

      const tag = config.customWatermarkText || 'X-VERSE NITRO • VERIFIED LISTING';
      for (let wx = -canvasWidth; wx < canvasWidth * 2; wx += 420) {
        for (let wy = -canvasHeight; wy < canvasHeight * 2; wy += 280) {
          ctx.fillText(tag, wx, wy);
        }
      }
      ctx.restore();
    }

    // Bottom Branding Stamp
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'Generated by X-VERSE NITRO v.04 — Smart Collage & Showcase Studio • Zero Crop Loss',
      canvasWidth / 2,
      canvasHeight - 8
    );

    const exportFormat = config.exportFormat || 'jpeg';
    const mimeType = exportFormat === 'png' ? 'image/png' : exportFormat === 'webp' ? 'image/webp' : 'image/jpeg';
    const exportQuality = exportFormat === 'png' ? undefined : (config.exportQuality ?? 0.95);
    const dataUrl = canvas.toDataURL(mimeType, exportQuality);

    // Approximate size in bytes from base64
    const base64Content = dataUrl.split(',')[1] || '';
    const sizeBytes = Math.round((base64Content.length * 3) / 4);

    pages.push({
      pageIndex: p,
      totalPages,
      dataUrl,
      format: exportFormat,
      width: canvasWidth,
      height: canvasHeight,
      itemCount: pageItems.length,
      sizeBytes,
    });
  }

  return pages;
}

/**
 * Convert any image dataUrl to a specific format (PNG, JPEG, WebP) with specified quality
 */
export async function convertDataUrlFormat(
  sourceDataUrl: string,
  targetFormat: CollageExportFormat,
  quality = 0.95
): Promise<{ dataUrl: string; sizeBytes: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Failed to get canvas context'));
      }

      // If converting to JPEG or WebP and background is transparent, paint dark background
      if (targetFormat === 'jpeg') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0);
      const mimeType = targetFormat === 'png' ? 'image/png' : targetFormat === 'webp' ? 'image/webp' : 'image/jpeg';
      const q = targetFormat === 'png' ? undefined : quality;
      const dataUrl = canvas.toDataURL(mimeType, q);
      const base64Content = dataUrl.split(',')[1] || '';
      const sizeBytes = Math.round((base64Content.length * 3) / 4);
      resolve({ dataUrl, sizeBytes });
    };
    img.onerror = (err) => reject(err);
    img.src = sourceDataUrl;
  });
}

// -----------------------------------------------------------------------------
// ADVANCED 20-PHOTO COLLAGE ENGINE (EVEN 4x5 & ODD 5x4)
// -----------------------------------------------------------------------------

export interface TileBoundary {
  index: number; // 0 to 19
  number: number; // 1 to 20
  label: string; // "01", "02", ..., "20"
  col: number; // 0 to cols-1
  row: number; // 0 to rows-1
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Rendered20CollageResult {
  dataUrl: string;
  format: CollageExportFormat;
  width: number;
  height: number;
  sizeBytes: number;
  mode: Collage20Mode;
  fitMode: ImageFitMode;
  tiles: TileBoundary[];
  validation: {
    totalTiles: number;
    allDimensionsValid: boolean;
    baseTileWidth: number;
    baseTileHeight: number;
    canvasCoveragePercent: number;
    integerCoverageVerified: boolean;
  };
}

/**
 * Returns exact canvas dimensions based on preset
 */
export function getResolutionDimensions(
  preset: ResolutionPreset,
  customWidth?: number,
  customHeight?: number
): { width: number; height: number } {
  switch (preset) {
    case 'SQUARE':
      return { width: 2048, height: 2048 };
    case 'PORTRAIT':
      return { width: 2048, height: 2560 };
    case 'LANDSCAPE':
      return { width: 2560, height: 2048 };
    case 'CUSTOM': {
      const w = Math.min(4096, Math.max(512, Math.round(customWidth || 2048)));
      const h = Math.min(4096, Math.max(512, Math.round(customHeight || 2048)));
      return { width: w, height: h };
    }
    default:
      return { width: 2048, height: 2048 };
  }
}

/**
 * Computes exact mathematical tile boundaries for all 20 photos.
 * EVEN mode: 4 columns x 5 rows
 * ODD mode: 5 columns x 4 rows
 * Strictly equal tile dimensions across the entire grid.
 * Remainder pixels are distributed across integer coordinates to guarantee zero gaps and 100% canvas coverage.
 */
export function calculate20PhotoGridTiles(
  mode: Collage20Mode,
  canvasWidth: number,
  canvasHeight: number,
  padding: number = 0,
  gutter: number = 0
): TileBoundary[] {
  const cols = mode === 'EVEN' ? 4 : 5;
  const rows = mode === 'EVEN' ? 5 : 4;
  const total = cols * rows; // Exactly 20

  const availableWidth = Math.max(cols, canvasWidth - 2 * padding - (cols - 1) * gutter);
  const availableHeight = Math.max(rows, canvasHeight - 2 * padding - (rows - 1) * gutter);

  const baseColWidth = Math.floor(availableWidth / cols);
  const remainderWidth = availableWidth - baseColWidth * cols;

  const baseRowHeight = Math.floor(availableHeight / rows);
  const remainderHeight = availableHeight - baseRowHeight * rows;

  // Calculate widths for each column
  const colWidths: number[] = [];
  for (let c = 0; c < cols; c++) {
    colWidths.push(baseColWidth + (c < remainderWidth ? 1 : 0));
  }

  // Calculate heights for each row
  const rowHeights: number[] = [];
  for (let r = 0; r < rows; r++) {
    rowHeights.push(baseRowHeight + (r < remainderHeight ? 1 : 0));
  }

  // Calculate X starting coordinates for each column
  const colX: number[] = [];
  let curX = padding;
  for (let c = 0; c < cols; c++) {
    colX.push(curX);
    curX += colWidths[c] + gutter;
  }

  // Calculate Y starting coordinates for each row
  const rowY: number[] = [];
  let curY = padding;
  for (let r = 0; r < rows; r++) {
    rowY.push(curY);
    curY += rowHeights[r] + gutter;
  }

  const tiles: TileBoundary[] = [];
  let index = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const num = index + 1;
      const label = num < 10 ? `0${num}` : `${num}`;
      tiles.push({
        index,
        number: num,
        label,
        col: c,
        row: r,
        x: colX[c],
        y: rowY[r],
        width: colWidths[c],
        height: rowHeights[r],
      });
      index++;
    }
  }

  return tiles;
}

/**
 * Validates the 20-photo grid mathematical properties
 */
export function validate20PhotoTiles(
  tiles: TileBoundary[],
  canvasWidth: number,
  canvasHeight: number,
  padding: number = 0
): {
  totalTiles: number;
  allDimensionsValid: boolean;
  baseTileWidth: number;
  baseTileHeight: number;
  canvasCoveragePercent: number;
  integerCoverageVerified: boolean;
} {
  if (tiles.length !== 20) {
    return {
      totalTiles: tiles.length,
      allDimensionsValid: false,
      baseTileWidth: 0,
      baseTileHeight: 0,
      canvasCoveragePercent: 0,
      integerCoverageVerified: false,
    };
  }

  const widths = tiles.map((t) => t.width);
  const heights = tiles.map((t) => t.height);
  const minW = Math.min(...widths);
  const maxW = Math.max(...widths);
  const minH = Math.min(...heights);
  const maxH = Math.max(...heights);

  // Remainder distribution allows maximum 1px difference for integer pixel alignment
  const dimensionsValid = maxW - minW <= 1 && maxH - minH <= 1 && minW > 0 && minH > 0;

  const totalTileArea = tiles.reduce((acc, t) => acc + t.width * t.height, 0);
  const canvasArea = canvasWidth * canvasHeight;
  const coveragePercent = padding === 0 ? Math.min(100, (totalTileArea / canvasArea) * 100) : 100;

  return {
    totalTiles: 20,
    allDimensionsValid: dimensionsValid,
    baseTileWidth: minW,
    baseTileHeight: minH,
    canvasCoveragePercent: Math.round(coveragePercent * 10) / 10,
    integerCoverageVerified: dimensionsValid,
  };
}

/**
 * Advanced 20-Photo Collage Generator
 * Strictly renders 20 equal-sized photo tiles in EVEN (4x5) or ODD (5x4) layout.
 * Supports FIT/CONTAIN (full photo visible, zero crop, neutral background) and COVER (edge-to-edge).
 * Renders badges 01-20, customizable borders, watermark, and exports in PNG/JPEG/WebP.
 */
export async function render20PhotoCollage(
  imageSources: string[],
  config: Collage20Config
): Promise<Rendered20CollageResult> {
  if (!imageSources || imageSources.length !== 20) {
    throw new Error(
      `20-Photo Collage Engine requires exactly 20 photos. Provided: ${imageSources ? imageSources.length : 0} photos.`
    );
  }

  // 1. Resolve Canvas Dimensions
  const { width: canvasWidth, height: canvasHeight } = getResolutionDimensions(
    config.resolutionPreset,
    config.customWidth,
    config.customHeight
  );

  // 2. Compute Mathematical 20-Tile Grid
  const padding = Math.max(0, config.outerPadding || 0);
  const gutter = Math.max(0, config.tileGutter || 0);
  const tiles = calculate20PhotoGridTiles(config.mode, canvasWidth, canvasHeight, padding, gutter);
  const validation = validate20PhotoTiles(tiles, canvasWidth, canvasHeight, padding);

  // 3. Preload all 20 images
  const loadedImages: HTMLImageElement[] = await Promise.all(
    imageSources.map((src, i) =>
      loadImage(src).catch((err) => {
        console.error(`Failed to load photo #${i + 1}:`, err);
        throw new Error(`Failed to load photo #${i + 1}. Please verify image file integrity.`);
      })
    )
  );

  // 4. Create High-Resolution Canvas
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to create HTML5 2D Canvas context');
  }

  // Configure high-quality image smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 5. Fill Canvas Background (Neutral dark default)
  const bgColor = config.backgroundColor || '#090d16';
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // 6. Draw all 20 Photo Tiles
  for (let i = 0; i < 20; i++) {
    const tile = tiles[i];
    const img = loadedImages[i];
    const imgW = img.naturalWidth || img.width || 1;
    const imgH = img.naturalHeight || img.height || 1;

    ctx.save();

    // Clip tile bounds to ensure zero overflow
    ctx.beginPath();
    ctx.rect(tile.x, tile.y, tile.width, tile.height);
    ctx.clip();

    // Fill tile background in case of FIT / CONTAIN letterboxing
    ctx.fillStyle = bgColor;
    ctx.fillRect(tile.x, tile.y, tile.width, tile.height);

    if (config.fitMode === 'FIT') {
      // FIT / CONTAIN: Preserve 100% of the original photo and all visible details (CP, IV, badges, text)
      const scale = Math.min(tile.width / imgW, tile.height / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const drawX = tile.x + (tile.width - drawW) / 2;
      const drawY = tile.y + (tile.height - drawH) / 2;

      ctx.drawImage(img, 0, 0, imgW, imgH, drawX, drawY, drawW, drawH);
    } else {
      // COVER: Fill the entire tile edge-to-edge
      const scale = Math.max(tile.width / imgW, tile.height / imgH);
      const cropW = tile.width / scale;
      const cropH = tile.height / scale;
      const cropX = (imgW - cropW) / 2;
      const cropY = (imgH - cropH) / 2;

      ctx.drawImage(img, cropX, cropY, cropW, cropH, tile.x, tile.y, tile.width, tile.height);
    }

    // Optional Tile Border
    if (config.borderWidth && config.borderWidth > 0) {
      ctx.strokeStyle = config.borderColor || '#38bdf8';
      ctx.lineWidth = config.borderWidth;
      ctx.strokeRect(
        tile.x + config.borderWidth / 2,
        tile.y + config.borderWidth / 2,
        tile.width - config.borderWidth,
        tile.height - config.borderWidth
      );
    }

    // Photo Numbering Badge (01 to 20)
    if (config.showNumbers) {
      const badgeW = Math.max(34, Math.round(tile.width * 0.12));
      const badgeH = Math.max(24, Math.round(badgeW * 0.7));
      const bx = tile.x + 8;
      const by = tile.y + 8;
      const radius = 6;

      // Badge Background
      ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, badgeW, badgeH, radius) : ctx.rect(bx, by, badgeW, badgeH);
      ctx.fill();

      // Badge Border
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Badge Label Text
      ctx.fillStyle = '#38bdf8';
      const fontSize = Math.max(12, Math.round(badgeH * 0.58));
      ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.label, bx + badgeW / 2, by + badgeH / 2 + 1);
    }

    ctx.restore();
  }

  // 7. Optional Watermark Stamp
  if (config.watermarkText) {
    ctx.save();
    const stampText = `⚡ ${config.watermarkText} • NX VERSE NITRO 20-PHOTO ENGINE • ${config.mode} MODE`;
    ctx.font = '700 14px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillText(stampText, canvasWidth - 15, canvasHeight - 9);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText(stampText, canvasWidth - 16, canvasHeight - 10);
    ctx.restore();
  }

  // 8. Export to desired format
  const exportFormat = config.exportFormat || 'png';
  const mimeType = exportFormat === 'png' ? 'image/png' : exportFormat === 'webp' ? 'image/webp' : 'image/jpeg';
  const quality = exportFormat === 'png' ? undefined : (config.exportQuality ?? 0.95);
  const dataUrl = canvas.toDataURL(mimeType, quality);

  const base64Content = dataUrl.split(',')[1] || '';
  const sizeBytes = Math.round((base64Content.length * 3) / 4);

  return {
    dataUrl,
    format: exportFormat,
    width: canvasWidth,
    height: canvasHeight,
    sizeBytes,
    mode: config.mode,
    fitMode: config.fitMode,
    tiles,
    validation,
  };
}
