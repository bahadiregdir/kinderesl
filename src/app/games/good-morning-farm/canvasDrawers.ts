'use client';

export type CharacterId =
  | 'cow'
  | 'pig'
  | 'sheep'
  | 'duck'
  | 'horse'
  | 'chicken'
  | 'apple'
  | 'ant'
  | 'sun'
  | 'star';

export interface StrokePath {
  points: Array<{ x: number; y: number }>;
}

export interface TraceGlyph {
  id: string;
  label: string;
  title: string;
  phonicsPrompt: string;
  word: string;
  character: CharacterId;
  worksheetSlug: string;
  worksheetTitle: string;
  strokes: StrokePath[];
}

export const TRACE_GLYPHS: TraceGlyph[] = [
  {
    id: 'A',
    label: 'A',
    title: 'Uppercase Letter A',
    phonicsPrompt: 'Trace Letter A! Slide down left, slide down right, and go across! /a/ /a/ Apple!',
    word: 'Apple & Ant',
    character: 'apple',
    worksheetSlug: '/worksheets/letter-a-tracing-and-phonics',
    worksheetTitle: 'Letter A Tracing & Phonics: Andy the Ant Loves Apples',
    strokes: [
      {
        points: [
          { x: 640, y: 170 },
          { x: 590, y: 310 },
          { x: 540, y: 460 },
        ],
      },
      {
        points: [
          { x: 640, y: 170 },
          { x: 690, y: 310 },
          { x: 740, y: 460 },
        ],
      },
      {
        points: [
          { x: 572, y: 365 },
          { x: 640, y: 365 },
          { x: 708, y: 365 },
        ],
      },
    ],
  },
  {
    id: 'C',
    label: 'C',
    title: 'Uppercase Letter C',
    phonicsPrompt: 'Trace Letter C! Start at the top and curve around like a big moon! /k/ /k/ Cow!',
    word: 'Cow',
    character: 'cow',
    worksheetSlug: '/worksheets/letter-tracing-worksheets-a-to-z',
    worksheetTitle: 'Letter Tracing Worksheets A to Z',
    strokes: [
      {
        points: [
          { x: 715, y: 205 },
          { x: 640, y: 170 },
          { x: 565, y: 215 },
          { x: 535, y: 315 },
          { x: 565, y: 415 },
          { x: 640, y: 455 },
          { x: 720, y: 420 },
        ],
      },
    ],
  },
  {
    id: 'P',
    label: 'P',
    title: 'Uppercase Letter P',
    phonicsPrompt: 'Trace Letter P! Pull straight down, then curve around the top! /p/ /p/ Pig!',
    word: 'Pig',
    character: 'pig',
    worksheetSlug: '/worksheets/beginning-sounds-clip-cards',
    worksheetTitle: 'Beginning Sounds Clip Cards A–Z',
    strokes: [
      {
        points: [
          { x: 565, y: 175 },
          { x: 565, y: 315 },
          { x: 565, y: 455 },
        ],
      },
      {
        points: [
          { x: 565, y: 175 },
          { x: 675, y: 180 },
          { x: 725, y: 245 },
          { x: 675, y: 310 },
          { x: 565, y: 315 },
        ],
      },
    ],
  },
  {
    id: 'S',
    label: 'S',
    title: 'Uppercase Letter S',
    phonicsPrompt: 'Trace Letter S! Curve like a snake from top to bottom! /s/ /s/ Sheep & Sun!',
    word: 'Sheep',
    character: 'sheep',
    worksheetSlug: '/worksheets/letter-tracing-worksheets-a-to-z',
    worksheetTitle: 'Letter Tracing Worksheets A to Z',
    strokes: [
      {
        points: [
          { x: 705, y: 205 },
          { x: 635, y: 175 },
          { x: 565, y: 215 },
          { x: 585, y: 290 },
          { x: 670, y: 335 },
          { x: 715, y: 400 },
          { x: 645, y: 455 },
          { x: 565, y: 425 },
        ],
      },
    ],
  },
  {
    id: '3',
    label: '3',
    title: 'Number 3',
    phonicsPrompt: 'Trace Number 3! Around the tree, around the tree, that is how we make a three!',
    word: '3 Ducks',
    character: 'duck',
    worksheetSlug: '/worksheets/counting-1-to-5-ladybug-party',
    worksheetTitle: "Lily the Ladybug's Party: Count & Trace Numbers 1 to 5",
    strokes: [
      {
        points: [
          { x: 570, y: 195 },
          { x: 650, y: 175 },
          { x: 715, y: 235 },
          { x: 635, y: 310 },
          { x: 725, y: 375 },
          { x: 655, y: 455 },
          { x: 565, y: 425 },
        ],
      },
    ],
  },
];

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the rich multi-layered parallax landscape backdrop on the 1280x720 canvas
 */
export function drawScenicWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  theme: 'train' | 'orchard' | 'easel' | 'carnival'
) {
  // 1. Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  if (theme === 'carnival') {
    skyGrad.addColorStop(0, '#1E1B4B');
    skyGrad.addColorStop(0.55, '#312E81');
    skyGrad.addColorStop(1, '#4338CA');
  } else {
    skyGrad.addColorStop(0, '#38BDF8');
    skyGrad.addColorStop(0.55, '#BAE6FD');
    skyGrad.addColorStop(1, '#E0F2FE');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Animated Sun or Carnival Twinkling Stars
  if (theme !== 'carnival') {
    ctx.save();
    const sunX = 1130;
    const sunY = 115;
    // Glowing outer aura
    const aura = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 110);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
    aura.addColorStop(0.5, 'rgba(250, 204, 21, 0.35)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
    ctx.fill();

    // Rotating rays
    ctx.translate(sunX, sunY);
    ctx.rotate(time * 0.25);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 48, Math.sin(a) * 48);
      ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 66);
      ctx.stroke();
    }
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Twinkling stars in carnival sky
    for (let i = 0; i < 28; i++) {
      const sx = (i * 173) % width;
      const sy = (i * 97) % 360;
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i));
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Drifting Parallax Clouds
  const drawCloud = (cx: number, cy: number, scale: number, alpha: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.arc(32, -12, 40, 0, Math.PI * 2);
    ctx.arc(72, -2, 34, 0, Math.PI * 2);
    ctx.arc(100, 10, 24, 0, Math.PI * 2);
    ctx.arc(-28, 10, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const c1x = ((time * 18) % (width + 300)) - 150;
  const c2x = ((time * 12 + 520) % (width + 300)) - 150;
  const c3x = ((time * 22 + 950) % (width + 300)) - 150;
  drawCloud(c1x, 110, 0.95, theme === 'carnival' ? 0.15 : 0.88);
  drawCloud(c2x, 165, 0.75, theme === 'carnival' ? 0.12 : 0.72);
  drawCloud(c3x, 85, 0.85, theme === 'carnival' ? 0.15 : 0.82);

  // 4. Distant Rolling Hills
  ctx.fillStyle = theme === 'carnival' ? '#1E3A8A' : '#86EFAC';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 410, 680, 495);
  ctx.quadraticCurveTo(1020, 560, 1280, 450);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // 5. Foreground Meadow Hill
  const hillGrad = ctx.createLinearGradient(0, 480, 0, 720);
  if (theme === 'carnival') {
    hillGrad.addColorStop(0, '#065F46');
    hillGrad.addColorStop(1, '#064E3B');
  } else {
    hillGrad.addColorStop(0, '#4ADE80');
    hillGrad.addColorStop(0.5, '#22C55E');
    hillGrad.addColorStop(1, '#15803D');
  }
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(420, 470, 880, 535);
  ctx.quadraticCurveTo(1120, 565, 1280, 515);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // 6. Distant Red Barn & Spinning Windmill on Left Horizon
  if (theme !== 'easel') {
    ctx.save();
    ctx.translate(105, 435);
    ctx.scale(0.65, 0.65);
    // Mini Barn
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-60, 20);
    ctx.lineTo(-40, -35);
    ctx.lineTo(0, -55);
    ctx.lineTo(40, -35);
    ctx.lineTo(60, 20);
    ctx.lineTo(60, 110);
    ctx.lineTo(-60, 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof trim
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-66, 24);
    ctx.lineTo(-40, -35);
    ctx.lineTo(0, -55);
    ctx.lineTo(40, -35);
    ctx.lineTo(66, 24);
    ctx.stroke();

    // Barn Door X
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.strokeRect(-26, 38, 52, 70);
    ctx.beginPath();
    ctx.moveTo(-26, 38);
    ctx.lineTo(26, 108);
    ctx.moveTo(26, 38);
    ctx.lineTo(-26, 108);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws an expressive, animated character badge/sprite at (cx, cy) with radius R
 */
export function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  character: CharacterId,
  cx: number,
  cy: number,
  radius: number,
  time: number,
  excited = false
) {
  ctx.save();
  const bob = excited ? Math.sin(time * 14) * 6 : Math.sin(time * 3.5) * 2.5;
  ctx.translate(cx, cy + bob);
  const s = radius / 52;
  ctx.scale(s, s);

  switch (character) {
    case 'cow': {
      // Ears
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(-42, -12, 14, 8, -0.3, 0, Math.PI * 2);
      ctx.ellipse(42, -12, 14, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Horns
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(-24, -32, 9, 0, Math.PI * 2);
      ctx.arc(24, -32, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spot
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.ellipse(-14, -14, 12, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-13, -12, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-12, -12, 3, 0, Math.PI * 2);
      ctx.arc(13, -12, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Pink Snout
      ctx.fillStyle = '#FECDD3';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 12, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Nostrils & Smile
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.arc(-9, 9, 3.5, 0, Math.PI * 2);
      ctx.arc(9, 9, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(0, 14, 9, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }

    case 'pig': {
      // Ears
      ctx.fillStyle = '#F472B6';
      ctx.strokeStyle = '#831843';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(-28, -28, 12, 16, -0.5, 0, Math.PI * 2);
      ctx.ellipse(28, -28, 12, 16, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = '#FBCFE8';
      ctx.beginPath();
      ctx.arc(0, 0, 35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(-14, -10, 4.5, 0, Math.PI * 2);
      ctx.arc(14, -10, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Snout
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.ellipse(0, 6, 17, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#831843';
      ctx.beginPath();
      ctx.arc(-6, 6, 3.2, 0, Math.PI * 2);
      ctx.arc(6, 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sheep': {
      // Wool puff circle ring
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 26, Math.sin(a) * 24, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Dark Face
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-10, -3, 5, 0, Math.PI * 2);
      ctx.arc(10, -3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-10, -3, 2.5, 0, Math.PI * 2);
      ctx.arc(10, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'duck': {
      // Head
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#854D0E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-12, -8, 4.5, 0, Math.PI * 2);
      ctx.arc(12, -8, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Orange Bill
      ctx.fillStyle = '#FB923C';
      ctx.strokeStyle = '#9A3412';
      ctx.beginPath();
      ctx.ellipse(0, 10, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'horse': {
      // Ears
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-22, -22);
      ctx.lineTo(-28, -44);
      ctx.lineTo(-10, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(22, -22);
      ctx.lineTo(28, -44);
      ctx.lineTo(10, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White blaze
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-7, -4);
      ctx.lineTo(0, 4);
      ctx.lineTo(7, -4);
      ctx.closePath();
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-14, -8, 4.5, 0, Math.PI * 2);
      ctx.arc(14, -8, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Muzzle
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.ellipse(0, 16, 21, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'chicken': {
      // Red Comb
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-10, -32, 8, 0, Math.PI * 2);
      ctx.arc(0, -36, 10, 0, Math.PI * 2);
      ctx.arc(10, -32, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Body/Head
      ctx.fillStyle = '#FFFBEB';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 2, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-12, -6, 4.5, 0, Math.PI * 2);
      ctx.arc(12, -6, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Beak
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(-9, 3);
      ctx.lineTo(9, 3);
      ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'apple': {
      // Stem & Leaf
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(4, -38, 12, -36);
      ctx.stroke();

      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(12, -30, 12, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Glossy Red Apple
      const appleGrad = ctx.createRadialGradient(-10, -10, 5, 0, 4, 36);
      appleGrad.addColorStop(0, '#FCA5A5');
      appleGrad.addColorStop(0.3, '#EF4444');
      appleGrad.addColorStop(1, '#B91C1C');
      ctx.fillStyle = appleGrad;
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-10, 4, 24, 0, Math.PI * 2);
      ctx.arc(10, 4, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute eyes on apple
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-10, 2, 4.5, 0, Math.PI * 2);
      ctx.arc(10, 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-10, 2, 2.5, 0, Math.PI * 2);
      ctx.arc(10, 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ant': {
      // Andy the Ant
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, -22);
      ctx.lineTo(-18, -38);
      ctx.moveTo(10, -22);
      ctx.lineTo(18, -38);
      ctx.stroke();

      ctx.fillStyle = '#B91C1C';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -4, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-9, -8, 6, 0, Math.PI * 2);
      ctx.arc(9, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-9, -8, 3, 0, Math.PI * 2);
      ctx.arc(9, -8, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 2, 10, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }

    case 'sun':
    case 'star': {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      const spikes = 5;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 34 : 16;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
