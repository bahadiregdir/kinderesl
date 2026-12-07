'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Dices,
  FileDown,
  Maximize2,
  Minimize2,
  Music,
  RotateCcw,
  Sparkles,
  Star,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CharacterId,
  drawCharacterSprite,
  drawRoundedRect,
  drawScenicWorld,
  TRACE_GLYPHS,
} from './canvasDrawers';
import { farmAudio, speakEnglish } from './farmAudio';
import type { FarmAnimalId } from './FarmGraphics';
import { RotateLandscapePrompt } from '@/components/games/RotateLandscapePrompt';

type ArcadeMode = 'train' | 'slingshot' | 'tracing' | 'wheel';

interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  kind: 'star' | 'circle' | 'smoke' | 'ring';
}

interface TrainCrate {
  id: string;
  letter: string;
  word: string;
  phonics: string;
  character: CharacterId;
  animalSound?: FarmAnimalId;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  loaded: boolean;
  wagonIndex: number;
}

interface TrainLevel {
  title: string;
  prompt: string;
  wagons: Array<{
    letter: string;
    phonics: string;
    word: string;
    character: CharacterId;
    animalSound?: FarmAnimalId;
  }>;
}

const TRAIN_LEVELS: TrainLevel[] = [
  {
    title: 'Train 1: Letters A, C & P',
    prompt: 'Drag each parachute crate into its matching Phonics Train Wagon! A, C, and P!',
    wagons: [
      { letter: 'A', phonics: '/a/', word: 'Apple', character: 'apple' },
      { letter: 'C', phonics: '/k/', word: 'Cow', character: 'cow', animalSound: 'cow' },
      { letter: 'P', phonics: '/p/', word: 'Pig', character: 'pig', animalSound: 'pig' },
    ],
  },
  {
    title: 'Train 2: Letters D, H & S',
    prompt: 'All aboard Train 2! Match D for Duck, H for Horse, and S for Sheep!',
    wagons: [
      { letter: 'D', phonics: '/d/', word: 'Duck', character: 'duck', animalSound: 'duck' },
      { letter: 'H', phonics: '/h/', word: 'Horse', character: 'horse', animalSound: 'horse' },
      { letter: 'S', phonics: '/s/', word: 'Sheep', character: 'sheep', animalSound: 'sheep' },
    ],
  },
  {
    title: 'Train 3: Barnyard Sounds Express',
    prompt: 'Match the animal to its sound wagon! Moo, Oink, and Quack!',
    wagons: [
      { letter: 'MOO', phonics: 'Cow', word: 'Cow', character: 'cow', animalSound: 'cow' },
      { letter: 'OINK', phonics: 'Pig', word: 'Pig', character: 'pig', animalSound: 'pig' },
      { letter: 'CLUCK', phonics: 'Hen', word: 'Chicken', character: 'chicken', animalSound: 'chicken' },
    ],
  },
];

interface SlingshotLevel {
  animal: CharacterId;
  animalName: string;
  animalSound: FarmAnimalId;
  targetApples: number;
  cartSpeed: number;
  prompt: string;
}

const SLINGSHOT_LEVELS: SlingshotLevel[] = [
  {
    animal: 'horse',
    animalName: 'Horse',
    animalSound: 'horse',
    targetApples: 3,
    cartSpeed: 115,
    prompt: 'Pull back the slingshot or tap LAUNCH to shoot 3 apples into the Horse’s cart!',
  },
  {
    animal: 'pig',
    animalName: 'Pig',
    animalSound: 'pig',
    targetApples: 4,
    cartSpeed: 145,
    prompt: 'The Pig is hungry! Launch and catch 4 red apples in the moving harvest cart!',
  },
  {
    animal: 'cow',
    animalName: 'Cow',
    animalSound: 'cow',
    targetApples: 5,
    cartSpeed: 165,
    prompt: 'Big counting challenge! Launch 5 crunchy apples into the Cow’s basket!',
  },
];

interface FlyingApple {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

interface MemoryCard {
  id: string;
  pairId: string;
  kind: 'picture' | 'sound';
  label: string;
  subLabel: string;
  character: CharacterId;
  animalSound: FarmAnimalId;
  x: number;
  y: number;
  w: number;
  h: number;
  flipped: boolean;
  matched: boolean;
  flipProgress: number; // 0 = face down, 1 = face up
}

const HELPER_PROMPTS = [
  'Invite a friend wearing something BLUE to come to the Smartboard!',
  'Invite a friend sitting criss-cross applesauce with quiet hands!',
  'Invite a friend who can make their best COW sound ("Moo!")!',
  'Invite a friend wearing something RED or GREEN!',
  'Invite two friends to come up together as a Smartboard Partner Team!',
];

const COMPANION_WORKSHEETS = [
  {
    title: 'Farm Animals Match & Cut-and-Paste: Good Morning, Farm!',
    badge: 'Primary Vocabulary Printable (2 Pages)',
    description:
      'Matches the exact farm animals and sounds from the Phonics Express Train & Memory Flip!',
    href: '/worksheets/farm-animals-esl-vocabulary-and-tracing',
    pdfHref:
      'https://cdn.kinderesl.com/worksheets/farm-animals-esl-vocabulary-and-tracing/farm-animals-match-and-cut-paste.pdf',
  },
  {
    title: 'Letter A Tracing & Phonics: Andy the Ant Loves Apples',
    badge: 'Matches Finger-Tracing Studio & Slingshot',
    description:
      'Guided stroke-by-stroke Letter A tracing and Apple Hunt counting to follow up Mode 2 & Mode 3.',
    href: '/worksheets/letter-a-tracing-and-phonics',
    pdfHref:
      'https://cdn.kinderesl.com/worksheets/letter-a-tracing-and-phonics/andy-the-ant-letter-a.pdf',
  },
  {
    title: "Lily the Ladybug's Party: Count & Trace Numbers 1 to 5",
    badge: 'Early Math 1–5 Companion',
    description:
      'Reinforces 1-to-5 one-to-one counting and number tracing after playing the Orchard Slingshot.',
    href: '/worksheets/counting-1-to-5-ladybug-party',
    pdfHref:
      'https://cdn.kinderesl.com/worksheets/counting-1-to-5-ladybug-party/lily-ladybug-counting-1-5.pdf',
  },
  {
    title: 'Beginning Sounds Clip Cards A–Z & Farm Animal Bingo',
    badge: 'Small-Group Center Pack',
    description:
      '26 printable beginning-sound clip cards covering every letter A–Z for table centers.',
    href: '/worksheets/beginning-sounds-clip-cards',
    pdfHref:
      'https://cdn.kinderesl.com/worksheets/beginning-sounds-clip-cards/beginning-sounds-clip-cards.pdf',
  },
];

const CANVAS_W = 1280;
const CANVAS_H = 720;

export function GoodMorningFarmGame() {
  const [mode, setMode] = useState<ArcadeMode>('train');
  const [levelIdx, setLevelIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDocsDrawer, setShowDocsDrawer] = useState(false);
  const [helperPrompt, setHelperPrompt] = useState<string | null>(null);

  // Team Scoreboard state
  const [teamMode, setTeamMode] = useState(false);
  const [activeTeam, setActiveTeam] = useState<'sun' | 'rainbow'>('sun');
  const [classStars, setClassStars] = useState(0);
  const [teamSunStars, setTeamSunStars] = useState(0);
  const [teamRainbowStars, setTeamRainbowStars] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable 60fps Game Engine State Ref (avoids React re-render lag during 60fps physics)
  const engineRef = useRef<{
    time: number;
    particles: CanvasParticle[];
    bannerText: string;
    bannerSubText: string;
    levelCompleteTimer: number;

    // Mode 1: Train state
    trainX: number;
    trainTargetX: number;
    trainDeparting: boolean;
    crates: TrainCrate[];
    draggingCrateId: string | null;
    selectedCrateId: string | null;

    // Mode 2: Slingshot state
    slingAnchor: { x: number; y: number };
    slingPull: { x: number; y: number };
    isPullingSling: boolean;
    flyingApples: FlyingApple[];
    cartX: number;
    cartDir: number;
    caughtApples: number;
    targetApples: number;
    pegs: Array<{ x: number; y: number; r: number; note: number; hitTimer: number }>;

    // Mode 3: Finger Tracing state
    activeStrokeIdx: number;
    activePointIdx: number;
    isPointerDown: boolean;
    pointerPos: { x: number; y: number };
    rainbowTrails: Array<{ x: number; y: number; color: string; r: number }>;
    traceCompleted: boolean;

    // Mode 4: Spin Wheel & 3D Memory Flip state
    wheelAngle: number;
    wheelOmega: number;
    wheelPrompt: string;
    lastPegIdx: number;
    cards: MemoryCard[];
    flippedCardIds: string[];
    lockCardsTimer: number;
  }>({
    time: 0,
    particles: [],
    bannerText: '',
    bannerSubText: '',
    levelCompleteTimer: 0,

    trainX: -600,
    trainTargetX: 190,
    trainDeparting: false,
    crates: [],
    draggingCrateId: null,
    selectedCrateId: null,

    slingAnchor: { x: 240, y: 455 },
    slingPull: { x: 240, y: 455 },
    isPullingSling: false,
    flyingApples: [],
    cartX: 880,
    cartDir: 1,
    caughtApples: 0,
    targetApples: 3,
    pegs: [
      { x: 560, y: 310, r: 24, note: 0, hitTimer: 0 },
      { x: 700, y: 250, r: 24, note: 2, hitTimer: 0 },
      { x: 640, y: 410, r: 24, note: 4, hitTimer: 0 },
    ],

    activeStrokeIdx: 0,
    activePointIdx: 0,
    isPointerDown: false,
    pointerPos: { x: 0, y: 0 },
    rainbowTrails: [],
    traceCompleted: false,

    wheelAngle: 0,
    wheelOmega: 0,
    wheelPrompt: 'Swipe the Wheel or Tap SPIN, then Match the 3D Memory Cards!',
    lastPegIdx: 0,
    cards: [],
    flippedCardIds: [],
    lockCardsTimer: 0,
  });

  const voiceEnabledRef = useRef(voiceEnabled);
  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  const awardStar = useCallback(() => {
    setClassStars((s) => s + 1);
    if (teamMode) {
      if (activeTeam === 'sun') {
        setTeamSunStars((s) => s + 1);
      } else {
        setTeamRainbowStars((s) => s + 1);
      }
      setActiveTeam((prev) => (prev === 'sun' ? 'rainbow' : 'sun'));
    }
  }, [teamMode, activeTeam]);

  const spawnBurst = useCallback(
    (x: number, y: number, count = 28, kind: 'star' | 'circle' | 'ring' = 'star') => {
      const colors = ['#FACC15', '#34D399', '#F472B6', '#38BDF8', '#FB923C', '#A78BFA', '#FFFFFF'];
      const eng = engineRef.current;
      if (kind === 'ring') {
        eng.particles.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 10,
          color: '#FEF08A',
          alpha: 0.95,
          kind: 'ring',
        });
      }
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 2 + Math.random() * 6.5;
        eng.particles.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 1.8,
          size: 7 + Math.random() * 8,
          color: colors[i % colors.length],
          alpha: 1,
          kind: i % 2 === 0 ? 'star' : 'circle',
        });
      }
    },
    []
  );

  // Initialize Mode & Level inside the 60fps Engine
  const initLevel = useCallback(
    (targetMode: ArcadeMode, idx: number, announce = true) => {
      const eng = engineRef.current;
      eng.levelCompleteTimer = 0;

      if (targetMode === 'train') {
        const lvl = TRAIN_LEVELS[idx % TRAIN_LEVELS.length];
        eng.trainX = -650;
        eng.trainTargetX = 180;
        eng.trainDeparting = false;
        eng.draggingCrateId = null;
        eng.selectedCrateId = null;
        eng.bannerText = lvl.title;
        eng.bannerSubText = lvl.prompt;

        // Shuffle crate positions in the sky
        const order = [2, 0, 1];
        eng.crates = lvl.wagons.map((w, wIdx) => {
          const slot = order[wIdx];
          const hx = 340 + slot * 300;
          const hy = 215;
          return {
            id: `crate-${w.letter}`,
            letter: w.letter,
            word: w.word,
            phonics: w.phonics,
            character: w.character,
            animalSound: w.animalSound,
            homeX: hx,
            homeY: hy,
            x: hx,
            y: hy,
            loaded: false,
            wagonIndex: wIdx,
          };
        });

        farmAudio.playSfx('whistle', voiceEnabledRef.current);
        if (announce) {
          speakEnglish(lvl.prompt, voiceEnabledRef.current);
        }
      } else if (targetMode === 'slingshot') {
        const lvl = SLINGSHOT_LEVELS[idx % SLINGSHOT_LEVELS.length];
        eng.slingAnchor = { x: 235, y: 450 };
        eng.slingPull = { x: 235, y: 450 };
        eng.isPullingSling = false;
        eng.flyingApples = [];
        eng.cartX = 920;
        eng.cartDir = 1;
        eng.caughtApples = 0;
        eng.targetApples = lvl.targetApples;
        eng.bannerText = `Orchard Slingshot: Feed the ${lvl.animalName} ${lvl.targetApples} Apples!`;
        eng.bannerSubText = lvl.prompt;
        if (announce) {
          speakEnglish(lvl.prompt, voiceEnabledRef.current);
        }
      } else if (targetMode === 'tracing') {
        const glyph = TRACE_GLYPHS[idx % TRACE_GLYPHS.length];
        eng.activeStrokeIdx = 0;
        eng.activePointIdx = 0;
        eng.isPointerDown = false;
        eng.rainbowTrails = [];
        eng.traceCompleted = false;
        eng.bannerText = `Magic Finger Tracing: ${glyph.title} (${glyph.word})`;
        eng.bannerSubText = glyph.phonicsPrompt;
        if (announce) {
          speakEnglish(glyph.phonicsPrompt, voiceEnabledRef.current);
        }
      } else if (targetMode === 'wheel') {
        eng.wheelOmega = 0;
        eng.flippedCardIds = [];
        eng.lockCardsTimer = 0;
        eng.bannerText = 'Spin Wheel & 3D Memory Card Match!';
        eng.bannerSubText =
          'Spin the Carnival Wheel for a phonics challenge, then flip & match all 6 cards!';

        const rawCards: Array<Omit<MemoryCard, 'x' | 'y' | 'w' | 'h' | 'flipped' | 'matched' | 'flipProgress'>> = [
          {
            id: 'c-cow-pic',
            pairId: 'cow',
            kind: 'picture',
            label: 'Cow',
            subLabel: 'Picture Card',
            character: 'cow',
            animalSound: 'cow',
          },
          {
            id: 'c-cow-snd',
            pairId: 'cow',
            kind: 'sound',
            label: 'MOO!',
            subLabel: 'C • /k/ Cow',
            character: 'cow',
            animalSound: 'cow',
          },
          {
            id: 'c-pig-pic',
            pairId: 'pig',
            kind: 'picture',
            label: 'Pig',
            subLabel: 'Picture Card',
            character: 'pig',
            animalSound: 'pig',
          },
          {
            id: 'c-pig-snd',
            pairId: 'pig',
            kind: 'sound',
            label: 'OINK!',
            subLabel: 'P • /p/ Pig',
            character: 'pig',
            animalSound: 'pig',
          },
          {
            id: 'c-duck-pic',
            pairId: 'duck',
            kind: 'picture',
            label: 'Duck',
            subLabel: 'Picture Card',
            character: 'duck',
            animalSound: 'duck',
          },
          {
            id: 'c-duck-snd',
            pairId: 'duck',
            kind: 'sound',
            label: 'QUACK!',
            subLabel: 'D • /d/ Duck',
            character: 'duck',
            animalSound: 'duck',
          },
        ];

        // Deterministic classroom-friendly shuffle based on levelIdx
        const perm = idx % 2 === 0 ? [0, 3, 4, 1, 5, 2] : [2, 0, 5, 3, 1, 4];
        eng.cards = perm.map((pIdx, slotIdx) => {
          const item = rawCards[pIdx];
          const col = slotIdx % 3;
          const row = Math.floor(slotIdx / 3);
          return {
            ...item,
            x: 565 + col * 225,
            y: 185 + row * 225,
            w: 200,
            h: 195,
            flipped: false,
            matched: false,
            flipProgress: 0,
          };
        });

        if (announce) {
          speakEnglish(eng.bannerSubText, voiceEnabledRef.current);
        }
      }
    },
    []
  );

  useEffect(() => {
    initLevel(mode, levelIdx, true);
  }, [mode, levelIdx, initLevel]);

  // Manage background music
  useEffect(() => {
    if (musicEnabled) {
      farmAudio.startBgm();
    } else {
      farmAudio.stopBgm();
    }
    return () => farmAudio.stopBgm();
  }, [musicEnabled]);

  // Convert DOM Pointer Event to 1280x720 Canvas Coordinates
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  // Fire an apple in Mode 2 (either from Slingshot release or Easy Launch button)
  const launchApple = (vx: number, vy: number) => {
    const eng = engineRef.current;
    farmAudio.playSfx('whoosh', voiceEnabledRef.current);
    eng.flyingApples.push({
      x: eng.slingAnchor.x,
      y: eng.slingAnchor.y - 10,
      vx,
      vy,
      active: true,
    });
  };

  // ============================================================================
  // UNIFIED SMARTBOARD POINTER / TOUCH HANDLERS ON THE 1280x720 CANVAS
  // ============================================================================
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    const eng = engineRef.current;
    eng.isPointerDown = true;
    eng.pointerPos = pt;
    spawnBurst(pt.x, pt.y, 6, 'ring');

    // Check top-right Canvas "NEXT LEVEL >>" button if level is complete
    if (eng.levelCompleteTimer > 0 && pt.x >= 960 && pt.x <= 1230 && pt.y >= 24 && pt.y <= 92) {
      setLevelIdx((l) => l + 1);
      return;
    }

    // MODE 1: TRAIN PHONICS BUILDER
    if (mode === 'train') {
      // Check if user tapped a parachute crate
      for (const crate of eng.crates) {
        if (crate.loaded) continue;
        const dist = Math.hypot(pt.x - crate.x, pt.y - crate.y);
        if (dist <= 78) {
          eng.draggingCrateId = crate.id;
          eng.selectedCrateId = crate.id;
          crate.x = pt.x;
          crate.y = pt.y;
          if (crate.animalSound) {
            farmAudio.playAnimalCue(crate.animalSound, voiceEnabledRef.current);
          } else {
            farmAudio.playSfx('pop', voiceEnabledRef.current);
          }
          speakEnglish(`${crate.word}! ${crate.phonics} ${crate.word}!`, voiceEnabledRef.current);
          return;
        }
      }

      // Or if a crate was selected via tap, check if user tapped a train wagon
      if (eng.selectedCrateId) {
        const crate = eng.crates.find((c) => c.id === eng.selectedCrateId);
        if (crate && !crate.loaded) {
          for (let wIdx = 0; wIdx < 3; wIdx++) {
            const wx = eng.trainX + wIdx * 235 + 110;
            const wy = 515;
            if (Math.abs(pt.x - wx) < 105 && Math.abs(pt.y - wy) < 95) {
              attemptDropCrateInWagon(crate, wIdx);
              return;
            }
          }
        }
      }
    }

    // MODE 2: ORCHARD SLINGSHOT & BASKET CATCH
    if (mode === 'slingshot') {
      // Check "EASY LAUNCH" button on canvas (x: 80..310, y: 575..645)
      if (pt.x >= 80 && pt.x <= 320 && pt.y >= 575 && pt.y <= 650) {
        // Calculate velocity aimed toward the moving cart
        const flightTime = 1.05;
        const predictedCartX = Math.max(
          740,
          Math.min(1120, eng.cartX + eng.cartDir * 120 * flightTime * 0.5)
        );
        const dx = predictedCartX - eng.slingAnchor.x;
        const dy = 540 - eng.slingAnchor.y;
        const gravity = 820;
        const vx = dx / flightTime;
        const vy = (dy - 0.5 * gravity * flightTime * flightTime) / flightTime;
        launchApple(vx, vy);
        return;
      }

      // Check if grabbing the slingshot pouch
      const dist = Math.hypot(pt.x - eng.slingAnchor.x, pt.y - eng.slingAnchor.y);
      if (dist <= 115) {
        eng.isPullingSling = true;
        eng.slingPull = { x: pt.x, y: pt.y };
        farmAudio.playSfx('tick', voiceEnabledRef.current);
      }
    }

    // MODE 3: MAGIC FINGER TRACING
    if (mode === 'tracing') {
      checkTracingProgress(pt);
    }

    // MODE 4: SPIN WHEEL & 3D MEMORY FLIP
    if (mode === 'wheel') {
      // Check Wheel center/rim or "SPIN WHEEL" button (left side)
      const wheelCx = 275;
      const wheelCy = 375;
      if (
        Math.hypot(pt.x - wheelCx, pt.y - wheelCy) <= 195 ||
        (pt.x >= 150 && pt.x <= 400 && pt.y >= 590 && pt.y <= 655)
      ) {
        eng.wheelOmega = 11 + Math.random() * 6;
        farmAudio.playSfx('whoosh', voiceEnabledRef.current);
        return;
      }

      // Check 3D Memory Cards (right side)
      if (eng.lockCardsTimer <= 0 && eng.flippedCardIds.length < 2) {
        for (const card of eng.cards) {
          if (card.matched || card.flipped) continue;
          if (
            pt.x >= card.x &&
            pt.x <= card.x + card.w &&
            pt.y >= card.y &&
            pt.y <= card.y + card.h
          ) {
            card.flipped = true;
            eng.flippedCardIds.push(card.id);
            farmAudio.playSfx('pop', voiceEnabledRef.current);
            farmAudio.playAnimalCue(card.animalSound, voiceEnabledRef.current);
            speakEnglish(card.label, voiceEnabledRef.current);

            if (eng.flippedCardIds.length === 2) {
              const [c1, c2] = eng.flippedCardIds.map((id) =>
                eng.cards.find((c) => c.id === id)!
              );
              if (c1.pairId === c2.pairId) {
                c1.matched = true;
                c2.matched = true;
                eng.flippedCardIds = [];
                farmAudio.playSfx('fanfare', voiceEnabledRef.current);
                spawnBurst(card.x + card.w / 2, card.y + card.h / 2, 34, 'star');
                awardStar();

                if (eng.cards.every((c) => c.matched)) {
                  eng.levelCompleteTimer = 0.1;
                  speakEnglish(
                    'Incredible! You matched all the Barnyard Memory Cards!',
                    voiceEnabledRef.current
                  );
                }
              } else {
                eng.lockCardsTimer = 1.15;
              }
            }
            return;
          }
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    const eng = engineRef.current;
    eng.pointerPos = pt;

    if (mode === 'train' && eng.draggingCrateId) {
      const crate = eng.crates.find((c) => c.id === eng.draggingCrateId);
      if (crate && !crate.loaded) {
        crate.x = pt.x;
        crate.y = pt.y;
      }
    } else if (mode === 'slingshot' && eng.isPullingSling) {
      const dx = pt.x - eng.slingAnchor.x;
      const dy = pt.y - eng.slingAnchor.y;
      const maxPull = 125;
      const dist = Math.hypot(dx, dy);
      if (dist > maxPull) {
        eng.slingPull = {
          x: eng.slingAnchor.x + (dx / dist) * maxPull,
          y: eng.slingAnchor.y + (dy / dist) * maxPull,
        };
      } else {
        eng.slingPull = { x: pt.x, y: pt.y };
      }
    } else if (mode === 'tracing' && eng.isPointerDown) {
      checkTracingProgress(pt);
    }
  };

  const handlePointerUp = () => {
    const eng = engineRef.current;
    eng.isPointerDown = false;

    if (mode === 'train' && eng.draggingCrateId) {
      const crate = eng.crates.find((c) => c.id === eng.draggingCrateId);
      eng.draggingCrateId = null;
      if (crate && !crate.loaded) {
        // Check if over any of the 3 train wagons
        for (let wIdx = 0; wIdx < 3; wIdx++) {
          const wx = eng.trainX + wIdx * 235 + 110;
          const wy = 515;
          if (Math.abs(crate.x - wx) < 115 && Math.abs(crate.y - wy) < 115) {
            attemptDropCrateInWagon(crate, wIdx);
            return;
          }
        }
      }
    } else if (mode === 'slingshot' && eng.isPullingSling) {
      eng.isPullingSling = false;
      const dx = eng.slingAnchor.x - eng.slingPull.x;
      const dy = eng.slingAnchor.y - eng.slingPull.y;
      if (Math.hypot(dx, dy) > 18) {
        launchApple(dx * 7.8, dy * 7.8 - 120);
      }
      eng.slingPull = { ...eng.slingAnchor };
    }
  };

  const attemptDropCrateInWagon = (crate: TrainCrate, wIdx: number) => {
    const eng = engineRef.current;
    if (crate.wagonIndex === wIdx) {
      crate.loaded = true;
      eng.selectedCrateId = null;
      const wx = eng.trainX + wIdx * 235 + 110;
      const wy = 500;
      spawnBurst(wx, wy, 36, 'star');
      farmAudio.playSfx('chime', voiceEnabledRef.current);
      setTimeout(() => farmAudio.playSfx('whistle', voiceEnabledRef.current), 220);
      awardStar();
      speakEnglish(
        `Great job! ${crate.word} loaded onto the ${crate.letter} wagon!`,
        voiceEnabledRef.current
      );

      // Check if all 3 crates are loaded
      if (eng.crates.every((c) => c.loaded)) {
        eng.levelCompleteTimer = 0.1;
        setTimeout(() => {
          eng.trainDeparting = true;
          farmAudio.playSfx('whistle', voiceEnabledRef.current);
          speakEnglish(
            'All aboard! The Phonics Express Train is departing!',
            voiceEnabledRef.current
          );
        }, 700);
      }
    } else {
      farmAudio.playSfx('boing', voiceEnabledRef.current);
      speakEnglish(
        `Oops! ${crate.word} goes in the ${crate.letter} wagon! Try another wagon!`,
        voiceEnabledRef.current
      );
    }
  };

  const checkTracingProgress = (pt: { x: number; y: number }) => {
    const eng = engineRef.current;
    if (eng.traceCompleted) return;

    const glyph = TRACE_GLYPHS[levelIdx % TRACE_GLYPHS.length];
    const stroke = glyph.strokes[eng.activeStrokeIdx];
    if (!stroke) return;

    const targetPt = stroke.points[eng.activePointIdx];
    if (!targetPt) return;

    // Add rainbow paint drop when dragging near the easel
    if (pt.x > 420 && pt.x < 860 && pt.y > 120 && pt.y < 520) {
      const hue = (eng.time * 140) % 360;
      eng.rainbowTrails.push({
        x: pt.x,
        y: pt.y,
        color: `hsl(${hue}, 92%, 56%)`,
        r: 22,
      });
    }

    const dist = Math.hypot(pt.x - targetPt.x, pt.y - targetPt.y);
    if (dist <= 62) {
      farmAudio.playScaleNote(eng.activePointIdx + eng.activeStrokeIdx * 2, voiceEnabledRef.current);
      spawnBurst(targetPt.x, targetPt.y, 16, 'star');
      eng.activePointIdx += 1;

      if (eng.activePointIdx >= stroke.points.length) {
        eng.activeStrokeIdx += 1;
        eng.activePointIdx = 0;

        if (eng.activeStrokeIdx >= glyph.strokes.length) {
          eng.traceCompleted = true;
          eng.levelCompleteTimer = 0.1;
          farmAudio.playSfx('fanfare', voiceEnabledRef.current);
          spawnBurst(640, 315, 55, 'star');
          awardStar();
          speakEnglish(
            `Awesome tracing! You wrote ${glyph.title} for ${glyph.word}!`,
            voiceEnabledRef.current
          );
        } else {
          farmAudio.playSfx('sparkle', voiceEnabledRef.current);
        }
      }
    }
  };

  // ============================================================================
  // MAIN 60FPS HTML5 CANVAS GAME LOOP
  // ============================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const eng = engineRef.current;
      eng.time += dt;
      if (eng.levelCompleteTimer > 0) {
        eng.levelCompleteTimer += dt;
      }

      // 1. Draw Parallax World Backdrop
      const worldTheme =
        mode === 'train'
          ? 'train'
          : mode === 'slingshot'
          ? 'orchard'
          : mode === 'tracing'
          ? 'easel'
          : 'carnival';
      drawScenicWorld(ctx, CANVAS_W, CANVAS_H, eng.time, worldTheme);

      // 2. Top Smartboard Prompt Banner on Canvas
      ctx.save();
      drawRoundedRect(ctx, 40, 20, eng.levelCompleteTimer > 0 ? 900 : 1200, 76, 22);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      ctx.fillStyle = '#FDE047';
      ctx.font = '900 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(eng.bannerText, 68, 52);

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 17px system-ui, -apple-system, sans-serif';
      ctx.fillText(eng.bannerSubText, 68, 79);
      ctx.restore();

      // If Level Completed, draw Pulsing "NEXT LEVEL >>" Button at Top Right
      if (eng.levelCompleteTimer > 0) {
        ctx.save();
        const pulse = 1 + Math.sin(eng.time * 8) * 0.03;
        ctx.translate(1095, 58);
        ctx.scale(pulse, pulse);
        drawRoundedRect(ctx, -135, -34, 270, 68, 20);
        ctx.fillStyle = '#10B981';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 22px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('NEXT CHALLENGE ▶', 0, 8);
        ctx.restore();
      }

      // ========================================================================
      // RENDER MODE 1: PHONICS EXPRESS TRAIN BUILDER
      // ========================================================================
      if (mode === 'train') {
        const lvl = TRAIN_LEVELS[levelIdx % TRAIN_LEVELS.length];

        // Update Train Position
        if (!eng.trainDeparting) {
          eng.trainX += (eng.trainTargetX - eng.trainX) * Math.min(1, dt * 4.5);
        } else {
          eng.trainX += 460 * dt;
          if (eng.trainX > 1450) {
            setLevelIdx((l) => l + 1);
          }
        }

        // Emit Steam Puffs from Locomotive Chimney
        if (Math.random() < 0.35) {
          eng.particles.push({
            x: eng.trainX + 860,
            y: 370,
            vx: -35 + (Math.random() - 0.5) * 20,
            vy: -45 - Math.random() * 35,
            size: 16 + Math.random() * 14,
            color: eng.trainDeparting ? '#FDE047' : '#FFFFFF',
            alpha: 0.85,
            kind: 'smoke',
          });
        }

        // Draw Railroad Wooden Ties & Steel Tracks
        ctx.save();
        ctx.fillStyle = '#78350F';
        for (let tx = 0; tx < CANVAS_W; tx += 42) {
          ctx.fillRect(tx, 602, 24, 16);
        }
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(0, 596, CANVAS_W, 8);
        ctx.fillRect(0, 612, CANVAS_W, 6);
        ctx.restore();

        // Draw 3 Cargo Wagons + Locomotive Engine
        for (let wIdx = 0; wIdx < 3; wIdx++) {
          const wMeta = lvl.wagons[wIdx];
          const wx = eng.trainX + wIdx * 235;
          const wy = 445;

          // Coupling Bar
          ctx.fillStyle = '#334155';
          ctx.fillRect(wx + 210, 550, 35, 12);

          // Wagon Body
          ctx.save();
          drawRoundedRect(ctx, wx, wy, 215, 125, 18);
          const wagonColors = ['#EF4444', '#F59E0B', '#0EA5E9'];
          ctx.fillStyle = wagonColors[wIdx % 3];
          ctx.fill();
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();

          // Target Letter / Sound Badge on Wagon Front
          drawRoundedRect(ctx, wx + 22, wy + 18, 170, 88, 14);
          ctx.fillStyle = '#FFFBEB';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#1E293B';
          ctx.stroke();

          ctx.fillStyle = '#0F172A';
          ctx.textAlign = 'center';
          ctx.font = '900 42px system-ui, -apple-system, sans-serif';
          ctx.fillText(wMeta.letter, wx + 72, wy + 75);

          ctx.fillStyle = '#475569';
          ctx.font = '800 20px system-ui, -apple-system, sans-serif';
          ctx.fillText(wMeta.phonics, wx + 145, wy + 70);
          ctx.restore();

          // Spinning Wagon Wheels
          [wx + 50, wx + 165].forEach((wheelX) => {
            ctx.save();
            ctx.translate(wheelX, 582);
            ctx.rotate(eng.trainX * 0.025);
            ctx.fillStyle = '#1E293B';
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(0, 0, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-20, 0);
            ctx.lineTo(20, 0);
            ctx.moveTo(0, -20);
            ctx.lineTo(0, 20);
            ctx.stroke();
            ctx.restore();
          });
        }

        // Draw Steam Locomotive Engine at the Front (Right side of wagons)
        const locoX = eng.trainX + 3 * 235;
        ctx.save();
        // Cabin
        drawRoundedRect(ctx, locoX, 375, 115, 195, 14);
        ctx.fillStyle = '#B91C1C';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();

        // Cabin Window with Engineer Andy the Ant
        drawRoundedRect(ctx, locoX + 18, 395, 78, 70, 10);
        ctx.fillStyle = '#E0F2FE';
        ctx.fill();
        drawCharacterSprite(ctx, 'ant', locoX + 57, 434, 28, eng.time, true);

        // Boiler Nose
        drawRoundedRect(ctx, locoX + 110, 440, 130, 130, 22);
        ctx.fillStyle = '#DC2626';
        ctx.fill();
        ctx.stroke();

        // Smokestack Chimney
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(locoX + 150, 375, 34, 65);
        drawRoundedRect(ctx, locoX + 140, 365, 54, 18, 6);
        ctx.fillStyle = '#FACC15';
        ctx.fill();

        // Cowcatcher Grill
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(locoX + 240, 570);
        ctx.lineTo(locoX + 280, 595);
        ctx.lineTo(locoX + 240, 595);
        ctx.closePath();
        ctx.fill();

        // Locomotive Big Wheels
        [locoX + 60, locoX + 175].forEach((wheelX) => {
          ctx.save();
          ctx.translate(wheelX, 576);
          ctx.rotate(eng.trainX * 0.025);
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, 30, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();

        // Draw Parachute / Loaded Cargo Crates
        for (const crate of eng.crates) {
          if (crate.loaded) {
            // Sit inside its matched wagon!
            crate.x = eng.trainX + crate.wagonIndex * 235 + 108;
            crate.y = 402;
          } else if (eng.draggingCrateId !== crate.id) {
            // Gentle floating sway in the sky
            const swayX = Math.sin(eng.time * 2.2 + crate.wagonIndex * 2) * 14;
            const swayY = Math.cos(eng.time * 1.8 + crate.wagonIndex) * 8;
            crate.x += (crate.homeX + swayX - crate.x) * Math.min(1, dt * 8);
            crate.y += (crate.homeY + swayY - crate.y) * Math.min(1, dt * 8);
          }

          ctx.save();
          // Draw parachute canopy if still in the sky
          if (!crate.loaded) {
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(crate.x - 48, crate.y - 68);
            ctx.lineTo(crate.x - 32, crate.y - 25);
            ctx.moveTo(crate.x + 48, crate.y - 68);
            ctx.lineTo(crate.x + 32, crate.y - 25);
            ctx.stroke();

            ctx.fillStyle =
              eng.selectedCrateId === crate.id ? '#FACC15' : '#38BDF8';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(crate.x, crate.y - 68, 52, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Cargo Crate Box
          const isSelected = eng.selectedCrateId === crate.id;
          drawRoundedRect(ctx, crate.x - 62, crate.y - 54, 124, 108, 22);
          ctx.fillStyle = crate.loaded
            ? '#DCFCE7'
            : isSelected
            ? '#FEF9C3'
            : '#FFFFFF';
          ctx.fill();
          ctx.lineWidth = isSelected ? 5 : 4;
          ctx.strokeStyle = crate.loaded
            ? '#16A34A'
            : isSelected
            ? '#F59E0B'
            : '#0F172A';
          ctx.stroke();

          // Character Sprite inside Crate
          drawCharacterSprite(
            ctx,
            crate.character,
            crate.x,
            crate.y - 12,
            34,
            eng.time,
            crate.loaded || isSelected
          );

          // Word Label at Bottom of Crate
          ctx.fillStyle = '#0F172A';
          ctx.textAlign = 'center';
          ctx.font = '900 20px system-ui, -apple-system, sans-serif';
          ctx.fillText(crate.word, crate.x, crate.y + 42);
          ctx.restore();
        }
      }

      // ========================================================================
      // RENDER MODE 2: ORCHARD SLINGSHOT & BASKET CATCH (COUNTING 1-5)
      // ========================================================================
      if (mode === 'slingshot') {
        const lvl = SLINGSHOT_LEVELS[levelIdx % SLINGSHOT_LEVELS.length];

        // 1. Update Moving Harvest Cart on the Right
        if (eng.caughtApples < eng.targetApples) {
          eng.cartX += eng.cartDir * lvl.cartSpeed * dt;
          if (eng.cartX > 1110) {
            eng.cartX = 1110;
            eng.cartDir = -1;
          } else if (eng.cartX < 760) {
            eng.cartX = 760;
            eng.cartDir = 1;
          }
        }

        // 2. Draw Visual 5-Frame Counter Board at Top Center
        ctx.save();
        const frameW = lvl.targetApples * 66 + 24;
        drawRoundedRect(ctx, 640 - frameW / 2, 112, frameW, 74, 18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#F59E0B';
        ctx.stroke();

        for (let i = 0; i < lvl.targetApples; i++) {
          const sx = 640 - frameW / 2 + 45 + i * 66;
          const sy = 149;
          const filled = i < eng.caughtApples;
          ctx.beginPath();
          ctx.arc(sx, sy, 24, 0, Math.PI * 2);
          ctx.fillStyle = filled ? '#DCFCE7' : '#F1F5F9';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = filled ? '#16A34A' : '#CBD5E1';
          ctx.stroke();

          if (filled) {
            drawCharacterSprite(ctx, 'apple', sx, sy, 20, eng.time, true);
          } else {
            ctx.fillStyle = '#94A3B8';
            ctx.textAlign = 'center';
            ctx.font = '900 22px system-ui, -apple-system, sans-serif';
            ctx.fillText(String(i + 1), sx, sy + 8);
          }
        }
        ctx.restore();

        // 3. Draw Musical Bounce Pegs in the Middle
        for (const peg of eng.pegs) {
          if (peg.hitTimer > 0) peg.hitTimer = Math.max(0, peg.hitTimer - dt);
          ctx.save();
          const scale = peg.hitTimer > 0 ? 1.25 : 1;
          ctx.translate(peg.x, peg.y);
          ctx.scale(scale, scale);
          ctx.fillStyle = peg.hitTimer > 0 ? '#FEF08A' : '#F59E0B';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, peg.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#78350F';
          ctx.textAlign = 'center';
          ctx.font = '900 18px system-ui, -apple-system, sans-serif';
          ctx.fillText('♪', 0, 6);
          ctx.restore();
        }

        // 4. Draw Dotted Parabolic Aiming Trajectory when Pulling Slingshot
        if (eng.isPullingSling) {
          const dx = eng.slingAnchor.x - eng.slingPull.x;
          const dy = eng.slingAnchor.y - eng.slingPull.y;
          const vx = dx * 7.8;
          const vy = dy * 7.8 - 120;
          const g = 820;

          ctx.save();
          for (let step = 1; step <= 18; step++) {
            const t = step * 0.065;
            const px = eng.slingAnchor.x + vx * t;
            const py = eng.slingAnchor.y - 10 + vy * t + 0.5 * g * t * t;
            ctx.fillStyle = `rgba(254, 240, 138, ${1 - step / 20})`;
            ctx.beginPath();
            ctx.arc(px, py, 6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 5. Draw Wooden Slingshot Fork & Elastic Bands on Left
        ctx.save();
        // Elastic Band Behind
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(eng.slingAnchor.x - 24, eng.slingAnchor.y - 12);
        ctx.lineTo(eng.slingPull.x, eng.slingPull.y);
        ctx.lineTo(eng.slingAnchor.x + 24, eng.slingAnchor.y - 12);
        ctx.stroke();

        // Wooden Y-Frame
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(eng.slingAnchor.x, 565);
        ctx.lineTo(eng.slingAnchor.x, 485);
        ctx.lineTo(eng.slingAnchor.x - 28, 440);
        ctx.moveTo(eng.slingAnchor.x, 485);
        ctx.lineTo(eng.slingAnchor.x + 28, 440);
        ctx.stroke();

        // Apple inside Slingshot Pouch
        drawCharacterSprite(
          ctx,
          'apple',
          eng.slingPull.x,
          eng.slingPull.y - 6,
          28,
          eng.time,
          eng.isPullingSling
        );

        // "🚀 TAP TO LAUNCH APPLE!" Accessibility Button Below Slingshot
        drawRoundedRect(ctx, 85, 582, 230, 58, 18);
        ctx.fillStyle = '#EF4444';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = '900 19px system-ui, -apple-system, sans-serif';
        ctx.fillText('🚀 TAP TO LAUNCH!', 200, 618);
        ctx.restore();

        // 6. Update & Draw Flying Physics Apples
        const gravity = 820;
        for (const app of eng.flyingApples) {
          if (!app.active) continue;
          app.x += app.vx * dt;
          app.y += app.vy * dt;
          app.vy += gravity * dt;

          // Check collision with Musical Pegs
          for (const peg of eng.pegs) {
            const dist = Math.hypot(app.x - peg.x, app.y - peg.y);
            if (dist < peg.r + 22) {
              const nx = (app.x - peg.x) / dist;
              const ny = (app.y - peg.y) / dist;
              app.vx = nx * 360;
              app.vy = ny * 360 - 90;
              peg.hitTimer = 0.25;
              farmAudio.playScaleNote(peg.note, voiceEnabledRef.current);
              spawnBurst(peg.x, peg.y, 12, 'star');
            }
          }

          // Check if caught in the Animal's Harvest Cart!
          if (
            Math.abs(app.x - eng.cartX) < 92 &&
            app.y >= 490 &&
            app.y <= 575 &&
            eng.caughtApples < eng.targetApples
          ) {
            app.active = false;
            eng.caughtApples += 1;
            const countNow = eng.caughtApples;
            farmAudio.playSfx('crunch', voiceEnabledRef.current);
            farmAudio.playScaleNote(countNow, voiceEnabledRef.current);
            spawnBurst(eng.cartX, 515, 32, 'star');

            if (countNow >= eng.targetApples) {
              eng.levelCompleteTimer = 0.1;
              awardStar();
              setTimeout(() => {
                farmAudio.playSfx('fanfare', voiceEnabledRef.current);
                farmAudio.playAnimalCue(lvl.animalSound, voiceEnabledRef.current);
                speakEnglish(
                  `${countNow}! Hooray! You fed ${countNow} apples to the ${lvl.animalName}!`,
                  voiceEnabledRef.current
                );
              }, 240);
            } else {
              speakEnglish(String(countNow), voiceEnabledRef.current);
            }
          }

          if (app.y > CANVAS_H + 50 || app.x > CANVAS_W + 50 || app.x < -50) {
            app.active = false;
          }

          if (app.active) {
            drawCharacterSprite(ctx, 'apple', app.x, app.y, 26, eng.time, true);
          }
        }

        // 7. Draw Moving Harvest Cart & Hungry Farm Animal on Right
        ctx.save();
        ctx.translate(eng.cartX, 535);
        // Animal behind cart
        drawCharacterSprite(
          ctx,
          lvl.animal,
          0,
          -68,
          44,
          eng.time,
          eng.caughtApples >= eng.targetApples
        );

        // Wooden Harvest Basket Cart
        drawRoundedRect(ctx, -88, -22, 176, 68, 16);
        ctx.fillStyle = '#B45309';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();

        // Caught Apples sitting inside Cart
        for (let i = 0; i < eng.caughtApples; i++) {
          const ax = -55 + i * 28;
          drawCharacterSprite(ctx, 'apple', ax, -18, 16, eng.time, false);
        }

        // Counter Text on Cart Front
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = '900 22px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${eng.caughtApples} / ${eng.targetApples} APPLES`, 0, 22);

        // Cart Wheels
        [-58, 58].forEach((wx) => {
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(wx, 52, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      }

      // ========================================================================
      // RENDER MODE 3: MAGIC RAINBOW FINGER-TRACING EASEL
      // ========================================================================
      if (mode === 'tracing') {
        const glyph = TRACE_GLYPHS[levelIdx % TRACE_GLYPHS.length];

        // Draw Wooden Orchard Easel Board
        ctx.save();
        drawRoundedRect(ctx, 380, 115, 520, 465, 28);
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#D97706';
        ctx.stroke();

        // Handwriting Baseline Guides inside Blackboard
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        [170, 315, 460].forEach((ly) => {
          ctx.beginPath();
          ctx.moveTo(420, ly);
          ctx.lineTo(860, ly);
          ctx.stroke();
        });
        ctx.setLineDash([]);

        // Draw All Glyph Strokes (Groove Channel)
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        glyph.strokes.forEach((stroke, sIdx) => {
          ctx.beginPath();
          stroke.points.forEach((p, pIdx) => {
            if (pIdx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.lineWidth = 56;
          ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
          ctx.stroke();

          // If stroke already completed, fill with Golden Emerald Glow
          if (sIdx < eng.activeStrokeIdx || eng.traceCompleted) {
            ctx.lineWidth = 44;
            ctx.strokeStyle = '#10B981';
            ctx.stroke();
          }
        });

        // Draw User Rainbow Paint Brush Drops
        for (const drop of eng.rainbowTrails) {
          ctx.fillStyle = drop.color;
          ctx.beginPath();
          ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Active Stroke Checkpoints & Animated Firefly Guide
        if (!eng.traceCompleted) {
          const activeStroke = glyph.strokes[eng.activeStrokeIdx];
          if (activeStroke) {
            activeStroke.points.forEach((pt, pIdx) => {
              const isDone = pIdx < eng.activePointIdx;
              const isNext = pIdx === eng.activePointIdx;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, isNext ? 26 : 16, 0, Math.PI * 2);
              ctx.fillStyle = isDone
                ? '#10B981'
                : isNext
                ? '#FACC15'
                : 'rgba(255, 255, 255, 0.35)';
              ctx.fill();
              ctx.lineWidth = 3;
              ctx.strokeStyle = '#FFFFFF';
              ctx.stroke();

              if (isNext) {
                ctx.fillStyle = '#0F172A';
                ctx.textAlign = 'center';
                ctx.font = '900 18px system-ui, -apple-system, sans-serif';
                ctx.fillText(String(pIdx + 1), pt.x, pt.y + 6);
              }
            });
          }
        }

        // Left Side Info Card: Letter & Word Preview
        drawRoundedRect(ctx, 70, 175, 270, 340, 24);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#38BDF8';
        ctx.stroke();

        ctx.fillStyle = '#0284C7';
        ctx.textAlign = 'center';
        ctx.font = '900 92px system-ui, -apple-system, sans-serif';
        ctx.fillText(glyph.label, 205, 290);

        drawCharacterSprite(
          ctx,
          glyph.character,
          205,
          385,
          44,
          eng.time,
          eng.traceCompleted
        );

        ctx.fillStyle = '#0F172A';
        ctx.font = '900 26px system-ui, -apple-system, sans-serif';
        ctx.fillText(glyph.word, 205, 475);

        // Right Side: Trace Progress & Character Selector Pills
        drawRoundedRect(ctx, 940, 175, 270, 340, 24);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#10B981';
        ctx.stroke();

        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.font = '900 20px system-ui, -apple-system, sans-serif';
        ctx.fillText('TRACE PROGRESS', 1075, 225);

        ctx.fillStyle = eng.traceCompleted ? '#16A34A' : '#D97706';
        ctx.font = '900 24px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          eng.traceCompleted
            ? '★ COMPLETE! ★'
            : `Stroke ${eng.activeStrokeIdx + 1} of ${glyph.strokes.length}`,
          1075,
          275
        );

        ctx.fillStyle = '#475569';
        ctx.font = '700 16px system-ui, -apple-system, sans-serif';
        ctx.fillText('Touch the yellow numbers', 1075, 330);
        ctx.fillText('in order with your finger!', 1075, 355);
        ctx.restore();
      }

      // ========================================================================
      // RENDER MODE 4: SPIN WHEEL & 3D MEMORY CARD FLIP
      // ========================================================================
      if (mode === 'wheel') {
        // 1. Update Wheel Physics
        if (eng.wheelOmega > 0.05) {
          eng.wheelAngle += eng.wheelOmega * dt;
          eng.wheelOmega *= Math.pow(0.42, dt);

          const sliceCount = 6;
          const currentPeg = Math.floor(
            ((eng.wheelAngle % (Math.PI * 2)) / (Math.PI * 2)) * sliceCount
          );
          if (currentPeg !== eng.lastPegIdx) {
            eng.lastPegIdx = currentPeg;
            farmAudio.playSfx('tick', voiceEnabledRef.current);
          }

          if (eng.wheelOmega <= 0.12) {
            eng.wheelOmega = 0;
            farmAudio.playSfx('chime', voiceEnabledRef.current);
            const prompts = [
              'Wheel Bonus: Everyone roar or moo like a COW!',
              'Wheel Bonus: Find the PIG memory pair!',
              'Wheel Bonus: Clap 3 times and find the DUCK pair!',
            ];
            const picked = prompts[Math.abs(currentPeg) % prompts.length];
            eng.bannerSubText = picked;
            speakEnglish(picked, voiceEnabledRef.current);
          }
        }

        // 2. Draw Carnival Spin Wheel on Left (cx: 275, cy: 365, r: 175)
        const wCx = 275;
        const wCy = 365;
        const wR = 175;
        const slices: Array<{ label: string; color: string; char: CharacterId }> = [
          { label: 'C • Cow', color: '#EF4444', char: 'cow' },
          { label: 'P • Pig', color: '#F59E0B', char: 'pig' },
          { label: 'D • Duck', color: '#10B981', char: 'duck' },
          { label: 'S • Sheep', color: '#3B82F6', char: 'sheep' },
          { label: 'H • Horse', color: '#8B5CF6', char: 'horse' },
          { label: 'A • Apple', color: '#EC4899', char: 'apple' },
        ];

        ctx.save();
        ctx.translate(wCx, wCy);
        ctx.rotate(eng.wheelAngle);
        const arc = (Math.PI * 2) / slices.length;
        slices.forEach((sl, idx) => {
          const a0 = idx * arc;
          const a1 = a0 + arc;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, wR, a0, a1);
          ctx.closePath();
          ctx.fillStyle = sl.color;
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();

          // Slice Label & Peg
          ctx.save();
          ctx.rotate(a0 + arc / 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '900 18px system-ui, -apple-system, sans-serif';
          ctx.fillText(sl.label, 65, 6);
          ctx.restore();
        });

        // Center Hub
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Top Pointer Flapper & "SPIN WHEEL!" Button
        ctx.save();
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wCx - 18, wCy - wR - 18);
        ctx.lineTo(wCx + 18, wCy - wR - 18);
        ctx.lineTo(wCx, wCy - wR + 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        drawRoundedRect(ctx, 155, 580, 240, 56, 18);
        ctx.fillStyle = '#FACC15';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.font = '900 20px system-ui, -apple-system, sans-serif';
        ctx.fillText('🎡 SPIN WHEEL!', 275, 615);
        ctx.restore();

        // 3. Update & Draw 3D Flipping Memory Cards on Right
        if (eng.lockCardsTimer > 0) {
          eng.lockCardsTimer -= dt;
          if (eng.lockCardsTimer <= 0) {
            eng.flippedCardIds.forEach((id) => {
              const c = eng.cards.find((card) => card.id === id);
              if (c && !c.matched) c.flipped = false;
            });
            eng.flippedCardIds = [];
          }
        }

        for (const card of eng.cards) {
          const targetFlip = card.flipped || card.matched ? 1 : 0;
          card.flipProgress += (targetFlip - card.flipProgress) * Math.min(1, dt * 12);

          // 3D Horizontal Scale factor: goes from 1 -> 0 -> 1 as flipProgress goes 0 -> 0.5 -> 1
          const showFront = card.flipProgress >= 0.5;
          const scaleX = Math.max(0.06, Math.abs(card.flipProgress * 2 - 1));

          ctx.save();
          ctx.translate(card.x + card.w / 2, card.y + card.h / 2);
          ctx.scale(scaleX, 1);

          drawRoundedRect(ctx, -card.w / 2, -card.h / 2, card.w, card.h, 22);
          if (!showFront) {
            // Card Back (KinderESL Star Pattern)
            const backGrad = ctx.createLinearGradient(0, -card.h / 2, 0, card.h / 2);
            backGrad.addColorStop(0, '#0EA5E9');
            backGrad.addColorStop(1, '#0284C7');
            ctx.fillStyle = backGrad;
            ctx.fill();
            ctx.lineWidth = 5;
            ctx.strokeStyle = '#FFFFFF';
            ctx.stroke();

            drawCharacterSprite(ctx, 'star', 0, -8, 34, eng.time, false);
            ctx.fillStyle = '#FEF08A';
            ctx.textAlign = 'center';
            ctx.font = '900 18px system-ui, -apple-system, sans-serif';
            ctx.fillText('TAP TO FLIP', 0, 56);
          } else {
            // Card Front
            ctx.fillStyle = card.matched ? '#DCFCE7' : '#FFFFFF';
            ctx.fill();
            ctx.lineWidth = 5;
            ctx.strokeStyle = card.matched ? '#16A34A' : '#F59E0B';
            ctx.stroke();

            if (card.kind === 'picture') {
              drawCharacterSprite(ctx, card.character, 0, -18, 42, eng.time, card.matched);
              ctx.fillStyle = '#0F172A';
              ctx.textAlign = 'center';
              ctx.font = '900 26px system-ui, -apple-system, sans-serif';
              ctx.fillText(card.label, 0, 62);
            } else {
              ctx.fillStyle = '#DC2626';
              ctx.textAlign = 'center';
              ctx.font = '900 32px system-ui, -apple-system, sans-serif';
              ctx.fillText(`"${card.label}"`, 0, -12);

              ctx.fillStyle = '#0F172A';
              ctx.font = '800 22px system-ui, -apple-system, sans-serif';
              ctx.fillText(card.subLabel, 0, 36);
            }
          }
          ctx.restore();
        }
      }

      // ========================================================================
      // RENDER GLOBAL 60FPS PARTICLES (Stars, Smoke, Touch Rings)
      // ========================================================================
      for (let i = eng.particles.length - 1; i >= 0; i--) {
        const p = eng.particles[i];
        if (p.kind === 'ring') {
          p.size += 180 * dt;
          p.alpha -= 2.2 * dt;
          if (p.alpha <= 0) {
            eng.particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        p.x += p.vx * (p.kind === 'smoke' ? dt : 1);
        p.y += p.vy * (p.kind === 'smoke' ? dt : 1);
        if (p.kind === 'smoke') {
          p.size += 18 * dt;
          p.alpha -= 0.55 * dt;
        } else {
          p.vy += 0.14;
          p.alpha -= 0.022;
        }

        if (p.alpha <= 0) {
          eng.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        if (p.kind === 'star') {
          ctx.beginPath();
          for (let s = 0; s < 10; s++) {
            const r = s % 2 === 0 ? p.size : p.size * 0.45;
            const a = (s * Math.PI) / 5 - Math.PI / 2;
            if (s === 0) ctx.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
            else ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = window.requestAnimationFrame(renderFrame);
    };

    animId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(animId);
  }, [mode, levelIdx, awardStar, spawnBurst]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const rollHelperPrompt = () => {
    farmAudio.playSfx('chime', voiceEnabled);
    const next = HELPER_PROMPTS[Math.floor(Math.random() * HELPER_PROMPTS.length)];
    setHelperPrompt(next);
    speakEnglish(next, voiceEnabled);
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-white flex flex-col justify-between select-none overflow-x-hidden">
      <RotateLandscapePrompt className="fixed z-50" />
      {/* TOP SMARTBOARD TEACHER HUD BAR */}
      <header className="bg-slate-900 border-b border-slate-800 px-3 sm:px-6 py-2.5 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Back & Title */}
          <div className="flex items-center gap-3">
            <Link
              href="/games"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-bold text-slate-100"
            >
              <ArrowLeft className="w-4 h-4 text-teal-400" />
              <span>Games Hub</span>
            </Link>
            <div className="hidden xl:flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-xs uppercase">
                60fps Canvas Arcade
              </span>
              <span className="font-extrabold text-sm text-white">
                Barnyard Phonics, Slingshot &amp; Tracing Studio
              </span>
            </div>
          </div>

          {/* Center: 4 True HTML5 Canvas Game Mode Switcher Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-800 p-1 rounded-2xl border border-slate-700">
            {(
              [
                { id: 'train', label: '🚂 1. Phonics Train' },
                { id: 'slingshot', label: '🎯 2. Apple Slingshot (1–5)' },
                { id: 'tracing', label: '✍️ 3. Finger Tracing' },
                { id: 'wheel', label: '🎡 4. Spin & 3D Memory' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setLevelIdx(0);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
                  mode === tab.id
                    ? 'bg-amber-400 text-slate-950 shadow-md scale-[1.02]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right: Classroom Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTeamMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                teamMode
                  ? 'bg-indigo-600 border-indigo-400 text-white'
                  : 'bg-slate-800 border-slate-700 text-amber-300'
              }`}
            >
              {teamMode ? (
                <>
                  <Users className="w-4 h-4" />
                  <span>☀️ {teamSunStars} vs 🌈 {teamRainbowStars}</span>
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                  <span>{classStars} Stars</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={rollHelperPrompt}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black"
              title="Pick next student helper"
            >
              <Dices className="w-4 h-4" />
              <span className="hidden sm:inline">Pick Helper</span>
            </button>

            <button
              type="button"
              onClick={() => setMusicEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border ${
                musicEnabled
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
              title="Toggle background music"
            >
              <Music className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setVoiceEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border ${
                voiceEnabled
                  ? 'bg-teal-600 border-teal-400 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title="Toggle voice and SFX"
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => initLevel(mode, levelIdx, true)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200"
              title="Restart current challenge"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowDocsDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden md:inline">PDF Worksheets</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold"
              title="Toggle Fullscreen"
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Student Turn Spinner Popup */}
      {helperPrompt && (
        <div className="max-w-2xl mx-auto mt-2 px-4 w-full z-30">
          <div className="bg-amber-300 border-2 border-amber-500 text-slate-950 rounded-2xl px-4 py-2.5 shadow-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Dices className="w-6 h-6 text-amber-900 shrink-0" />
              <p className="text-sm sm:text-base font-black">{helperPrompt}</p>
            </div>
            <button
              type="button"
              onClick={() => setHelperPrompt(null)}
              className="p-1 rounded-lg bg-amber-500/30 hover:bg-amber-500/60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 16:9 HD INTERACTIVE HTML5 2D CANVAS STAGE */}
      <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-4">
        <div className="relative w-full max-w-[1280px] aspect-16/9 rounded-3xl overflow-hidden border-4 border-slate-700 shadow-2xl bg-sky-200">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-full block touch-none cursor-pointer"
          />
        </div>

        {/* Sub-Canvas Quick Level / Letter Switcher Bar */}
        <div className="max-w-[1280px] w-full mt-2.5 flex flex-wrap items-center justify-between gap-2 px-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-bold mr-1">Jump to Level / Target:</span>
            {mode === 'train' &&
              TRAIN_LEVELS.map((lvl, idx) => (
                <button
                  key={lvl.title}
                  type="button"
                  onClick={() => setLevelIdx(idx)}
                  className={`px-3 py-1 rounded-lg font-extrabold border ${
                    levelIdx % TRAIN_LEVELS.length === idx
                      ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {lvl.title}
                </button>
              ))}
            {mode === 'slingshot' &&
              SLINGSHOT_LEVELS.map((lvl, idx) => (
                <button
                  key={lvl.animalName}
                  type="button"
                  onClick={() => setLevelIdx(idx)}
                  className={`px-3 py-1 rounded-lg font-extrabold border ${
                    levelIdx % SLINGSHOT_LEVELS.length === idx
                      ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  Feed {lvl.animalName} ({lvl.targetApples} Apples)
                </button>
              ))}
            {mode === 'tracing' &&
              TRACE_GLYPHS.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setLevelIdx(idx)}
                  className={`px-3 py-1 rounded-lg font-extrabold border ${
                    levelIdx % TRACE_GLYPHS.length === idx
                      ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  Trace &ldquo;{g.label}&rdquo; ({g.word})
                </button>
              ))}
            {mode === 'wheel' && (
              <button
                type="button"
                onClick={() => setLevelIdx((l) => l + 1)}
                className="px-3 py-1 rounded-lg font-extrabold bg-emerald-500 text-slate-950"
              >
                Shuffle New Memory Board
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowDocsDrawer(true)}
            className="text-amber-300 hover:text-amber-200 font-extrabold underline"
          >
            📄 View Matching Printable PDF Worksheets (4) →
          </button>
        </div>
      </div>

      {/* SLIDE-OVER TEACHER LESSON GUIDE & COMPANION WORKSHEETS DRAWER */}
      {showDocsDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xl bg-white h-full overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6 text-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#2E6B6B]">
                  Smartboard Instructional Documentation
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-0.5">
                  Teacher Guide &amp; Printable Worksheets
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowDocsDrawer(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#F0F7F7] border-2 border-[#2E6B6B]/30 rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#2E6B6B]" />
                <span>How Each Arcade Mode Connects to Your Worksheets</span>
              </h3>
              <ul className="text-xs sm:text-sm text-slate-700 space-y-2 list-disc list-inside font-medium">
                <li>
                  <strong>🚂 1. Phonics Train:</strong> Prepares children for{' '}
                  <em>Beginning Sounds Clip Cards A–Z</em> and{' '}
                  <em>Farm Animals Match &amp; Cut-and-Paste</em>.
                </li>
                <li>
                  <strong>🎯 2. Apple Slingshot (1–5):</strong> Builds one-to-one counting before{' '}
                  <em>Lily the Ladybug&apos;s Counting Party (1–5)</em>.
                </li>
                <li>
                  <strong>✍️ 3. Finger Tracing Studio:</strong> Models exact stroke order on the
                  Smartboard before children trace with pencils on{' '}
                  <em>Letter A Tracing &amp; Phonics</em>.
                </li>
                <li>
                  <strong>🎡 4. Spin &amp; 3D Memory:</strong> Whole-class review before small-group{' '}
                  <em>Farm Animal Bingo</em>.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              {COMPANION_WORKSHEETS.map((ws) => (
                <div
                  key={ws.href}
                  className="p-4 rounded-2xl border-2 border-slate-200 hover:border-[#2E6B6B] space-y-2 transition-all"
                >
                  <span className="text-[11px] font-black uppercase text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-0.5 rounded">
                    {ws.badge}
                  </span>
                  <h4 className="text-base font-black text-slate-900">{ws.title}</h4>
                  <p className="text-xs text-slate-600">{ws.description}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={ws.pdfHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Download / Print PDF</span>
                    </a>
                    <Link
                      href={ws.href}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                    >
                      <span>View Worksheet Page</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
