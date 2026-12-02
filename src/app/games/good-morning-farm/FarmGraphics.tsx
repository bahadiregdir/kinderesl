'use client';

import React from 'react';

export type FarmAnimalId = 'cow' | 'pig' | 'sheep' | 'duck' | 'horse' | 'chicken';
export type FarmFoodId = 'apple' | 'corn' | 'carrot' | 'clover' | 'hay' | 'seeds';

export function AnimalIllustration({
  animal,
  className = 'w-28 h-28',
  mood = 'happy',
  silhouette = false,
}: {
  animal: FarmAnimalId;
  className?: string;
  mood?: 'happy' | 'excited' | 'munching';
  silhouette?: boolean;
}) {
  const filterClass = silhouette ? 'brightness-0 contrast-200 opacity-75' : '';
  const animClass =
    mood === 'excited'
      ? 'animate-bounce'
      : mood === 'munching'
      ? 'scale-110 transition-transform duration-150'
      : 'transition-transform duration-300';

  switch (animal) {
    case 'cow':
      return (
        <svg
          viewBox="0 0 160 160"
          className={`${className} ${filterClass} ${animClass} select-none`}
          aria-hidden="true"
        >
          {/* Body */}
          <ellipse cx="80" cy="112" rx="46" ry="34" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          {/* Black Spots on Body */}
          <path
            d="M48 98 C60 95, 65 110, 52 120 C42 122, 38 108, 48 98 Z"
            fill="#1E293B"
          />
          <path
            d="M96 104 C112 98, 120 116, 106 128 C94 130, 88 114, 96 104 Z"
            fill="#1E293B"
          />
          {/* Legs / Hooves */}
          <rect x="48" y="132" width="14" height="18" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="48" y="143" width="14" height="7" rx="3" fill="#334155" />
          <rect x="98" y="132" width="14" height="18" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="98" y="143" width="14" height="7" rx="3" fill="#334155" />
          {/* Ears */}
          <ellipse
            cx="32"
            cy="56"
            rx="16"
            ry="9"
            transform="rotate(-18 32 56)"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <ellipse
            cx="32"
            cy="56"
            rx="10"
            ry="5"
            transform="rotate(-18 32 56)"
            fill="#FDA4AF"
          />
          <ellipse
            cx="128"
            cy="56"
            rx="16"
            ry="9"
            transform="rotate(18 128 56)"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <ellipse
            cx="128"
            cy="56"
            rx="10"
            ry="5"
            transform="rotate(18 128 56)"
            fill="#FDA4AF"
          />
          {/* Horns */}
          <path
            d="M48 38 Q42 20 56 26 Q58 34 56 40 Z"
            fill="#FDE68A"
            stroke="#1E293B"
            strokeWidth="3"
          />
          <path
            d="M112 38 Q118 20 104 26 Q102 34 104 40 Z"
            fill="#FDE68A"
            stroke="#1E293B"
            strokeWidth="3"
          />
          {/* Head */}
          <circle cx="80" cy="62" r="36" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          {/* Eye Patch */}
          <ellipse cx="64" cy="52" rx="13" ry="11" fill="#1E293B" />
          {/* Eyes */}
          <circle cx="64" cy="52" r="6" fill="#FFFFFF" />
          <circle cx="65" cy="52" r="3.5" fill="#0F172A" />
          <circle cx="96" cy="52" r="6" fill="#0F172A" />
          <circle cx="94" cy="50" r="2" fill="#FFFFFF" />
          {/* Pink Snout */}
          <ellipse
            cx="80"
            cy="78"
            rx="28"
            ry="18"
            fill="#FECDD3"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          {/* Nostrils */}
          <ellipse cx="70" cy="75" rx="4" ry="5.5" fill="#E11D48" />
          <ellipse cx="90" cy="75" rx="4" ry="5.5" fill="#E11D48" />
          {/* Smile */}
          <path
            d={mood === 'munching' ? 'M70 86 Q80 96 90 86 Z' : 'M68 85 Q80 94 92 85'}
            fill={mood === 'munching' ? '#9F1239' : 'none'}
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Golden Bell */}
          <circle cx="80" cy="102" r="7" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
        </svg>
      );

    case 'pig':
      return (
        <svg
          viewBox="0 0 160 160"
          className={`${className} ${filterClass} ${animClass} select-none`}
          aria-hidden="true"
        >
          {/* Curly Tail */}
          <path
            d="M126 105 Q144 96 138 112 Q132 122 145 118"
            fill="none"
            stroke="#F472B6"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Body */}
          <ellipse cx="80" cy="112" rx="46" ry="34" fill="#FBCFE8" stroke="#831843" strokeWidth="4" />
          {/* Feet */}
          <rect x="48" y="133" width="14" height="16" rx="6" fill="#F472B6" stroke="#831843" strokeWidth="3.5" />
          <rect x="98" y="133" width="14" height="16" rx="6" fill="#F472B6" stroke="#831843" strokeWidth="3.5" />
          {/* Floppy Ears */}
          <path
            d="M46 42 Q26 24 34 54 Q42 62 52 52 Z"
            fill="#F472B6"
            stroke="#831843"
            strokeWidth="3.5"
          />
          <path
            d="M114 42 Q134 24 126 54 Q118 62 108 52 Z"
            fill="#F472B6"
            stroke="#831843"
            strokeWidth="3.5"
          />
          {/* Head */}
          <circle cx="80" cy="66" r="38" fill="#FBCFE8" stroke="#831843" strokeWidth="4" />
          {/* Rosy Cheeks */}
          <circle cx="52" cy="74" r="7" fill="#F472B6" opacity="0.6" />
          <circle cx="108" cy="74" r="7" fill="#F472B6" opacity="0.6" />
          {/* Eyes */}
          <circle cx="64" cy="56" r="5.5" fill="#1E293B" />
          <circle cx="62" cy="54" r="2" fill="#FFFFFF" />
          <circle cx="96" cy="56" r="5.5" fill="#1E293B" />
          <circle cx="94" cy="54" r="2" fill="#FFFFFF" />
          {/* Piggy Snout */}
          <ellipse
            cx="80"
            cy="74"
            rx="19"
            ry="13"
            fill="#F472B6"
            stroke="#831843"
            strokeWidth="3.5"
          />
          <ellipse cx="73" cy="74" rx="3.5" ry="5" fill="#831843" />
          <ellipse cx="87" cy="74" rx="3.5" ry="5" fill="#831843" />
          {/* Smile */}
          <path
            d="M68 92 Q80 101 92 92"
            fill="none"
            stroke="#831843"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sheep':
      return (
        <svg
          viewBox="0 0 160 160"
          className={`${className} ${filterClass} ${animClass} select-none`}
          aria-hidden="true"
        >
          {/* Fluffy Wool Cloud Body */}
          <g fill="#F8FAFC" stroke="#334155" strokeWidth="3.5">
            <circle cx="52" cy="98" r="22" />
            <circle cx="108" cy="98" r="22" />
            <circle cx="48" cy="122" r="20" />
            <circle cx="112" cy="122" r="20" />
            <circle cx="80" cy="128" r="24" />
            <circle cx="80" cy="96" r="28" stroke="none" />
          </g>
          {/* Legs */}
          <rect x="54" y="134" width="12" height="17" rx="5" fill="#334155" />
          <rect x="94" y="134" width="12" height="17" rx="5" fill="#334155" />
          {/* Ears */}
          <ellipse
            cx="36"
            cy="64"
            rx="14"
            ry="7"
            transform="rotate(-20 36 64)"
            fill="#334155"
          />
          <ellipse
            cx="124"
            cy="64"
            rx="14"
            ry="7"
            transform="rotate(20 124 64)"
            fill="#334155"
          />
          {/* Dark Face */}
          <ellipse
            cx="80"
            cy="70"
            rx="30"
            ry="28"
            fill="#334155"
            stroke="#0F172A"
            strokeWidth="3.5"
          />
          {/* Top Wool Tuft */}
          <g fill="#FFFFFF" stroke="#334155" strokeWidth="3">
            <circle cx="66" cy="40" r="13" />
            <circle cx="94" cy="40" r="13" />
            <circle cx="80" cy="36" r="15" />
          </g>
          {/* Eyes */}
          <circle cx="67" cy="66" r="6" fill="#FFFFFF" />
          <circle cx="68" cy="66" r="3" fill="#0F172A" />
          <circle cx="93" cy="66" r="6" fill="#FFFFFF" />
          <circle cx="92" cy="66" r="3" fill="#0F172A" />
          {/* Cute Pink Nose & Smile */}
          <path
            d="M75 78 L85 78 L80 84 Z"
            fill="#FDA4AF"
          />
          <path
            d="M72 88 Q80 94 88 88"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'duck':
      return (
        <svg
          viewBox="0 0 160 160"
          className={`${className} ${filterClass} ${animClass} select-none`}
          aria-hidden="true"
        >
          {/* Webbed Feet */}
          <path d="M52 146 L40 154 L64 154 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M98 146 L86 154 L110 154 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
          {/* Duck Body */}
          <ellipse
            cx="80"
            cy="114"
            rx="44"
            ry="32"
            fill="#FACC15"
            stroke="#854D0E"
            strokeWidth="4"
          />
          {/* Wings */}
          <ellipse
            cx="40"
            cy="112"
            rx="12"
            ry="20"
            transform="rotate(18 40 112)"
            fill="#EAB308"
            stroke="#854D0E"
            strokeWidth="3.5"
          />
          <ellipse
            cx="120"
            cy="112"
            rx="12"
            ry="20"
            transform="rotate(-18 120 112)"
            fill="#EAB308"
            stroke="#854D0E"
            strokeWidth="3.5"
          />
          {/* Head */}
          <circle
            cx="80"
            cy="62"
            r="32"
            fill="#FACC15"
            stroke="#854D0E"
            strokeWidth="4"
          />
          {/* Top Feather Tuft */}
          <path
            d="M76 30 Q80 14 88 26 Q94 18 90 32"
            fill="#FACC15"
            stroke="#854D0E"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Eyes */}
          <circle cx="66" cy="54" r="5.5" fill="#1E293B" />
          <circle cx="64" cy="52" r="2" fill="#FFFFFF" />
          <circle cx="94" cy="54" r="5.5" fill="#1E293B" />
          <circle cx="92" cy="52" r="2" fill="#FFFFFF" />
          {/* Orange Duck Bill */}
          <ellipse
            cx="80"
            cy="73"
            rx="22"
            ry="11"
            fill="#FB923C"
            stroke="#9A3412"
            strokeWidth="3.5"
          />
          <path
            d="M62 73 Q80 81 98 73"
            fill="none"
            stroke="#9A3412"
            strokeWidth="2.5"
          />
        </svg>
      );

    case 'horse':
      return (
        <svg
          viewBox="0 0 160 160"
          className={`${className} ${filterClass} ${animClass} select-none`}
          aria-hidden="true"
        >
          {/* Body */}
          <ellipse
            cx="80"
            cy="116"
            rx="44"
            ry="30"
            fill="#B45309"
            stroke="#451A03"
            strokeWidth="4"
          />
          {/* Hooves */}
          <rect x="50" y="134" width="13" height="17" rx="5" fill="#92400E" stroke="#451A03" strokeWidth="3" />
          <rect x="50" y="144" width="13" height="7" rx="2" fill="#1E293B" />
          <rect x="97" y="134" width="13" height="17" rx="5" fill="#92400E" stroke="#451A03" strokeWidth="3" />
          <rect x="97" y="144" width="13" height="7" rx="2" fill="#1E293B" />
          {/* Pointed Ears */}
          <path
            d="M52 38 L44 16 L66 30 Z"
            fill="#B45309"
            stroke="#451A03"
            strokeWidth="3.5"
          />
          <path
            d="M108 38 L116 16 L94 30 Z"
            fill="#B45309"
            stroke="#451A03"
            strokeWidth="3.5"
          />
          {/* Head */}
          <ellipse
            cx="80"
            cy="64"
            rx="32"
            ry="36"
            fill="#B45309"
            stroke="#451A03"
            strokeWidth="4"
          />
          {/* White Blaze on Forehead */}
          <path
            d="M80 34 L73 56 L80 66 L87 56 Z"
            fill="#FEF3C7"
          />
          {/* Mane Tuft */}
          <path
            d="M68 28 Q80 12 92 28 Q84 36 68 28 Z"
            fill="#451A03"
          />
          {/* Eyes */}
          <circle cx="64" cy="56" r="5.5" fill="#1E293B" />
          <circle cx="62" cy="54" r="2" fill="#FFFFFF" />
          <circle cx="96" cy="56" r="5.5" fill="#1E293B" />
          <circle cx="94" cy="54" r="2" fill="#FFFFFF" />
          {/* Tan Muzzle */}
          <ellipse
            cx="80"
            cy="82"
            rx="24"
            ry="16"
            fill="#FDE68A"
            stroke="#451A03"
            strokeWidth="3.5"
          />
          <circle cx="71" cy="79" r="3.5" fill="#451A03" />
          <circle cx="89" cy="79" r="3.5" fill="#451A03" />
          <path
            d="M70 89 Q80 96 90 89"
            fill="none"
            stroke="#451A03"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'chicken':
      return (
        <svg
          viewBox="0 0 160 160"
          className={`${className} ${filterClass} ${animClass} select-none`}
          aria-hidden="true"
        >
          {/* Red Comb on Head */}
          <g fill="#EF4444" stroke="#7F1D1D" strokeWidth="3">
            <circle cx="70" cy="26" r="9" />
            <circle cx="82" cy="22" r="11" />
            <circle cx="94" cy="28" r="8" />
          </g>
          {/* Feet */}
          <path d="M64 138 L64 152 M56 152 L72 152" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M96 138 L96 152 M88 152 L104 152" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          {/* Plump Hen Body */}
          <circle
            cx="80"
            cy="92"
            r="46"
            fill="#FFFBEB"
            stroke="#78350F"
            strokeWidth="4"
          />
          {/* Wings */}
          <ellipse
            cx="36"
            cy="96"
            rx="12"
            ry="22"
            transform="rotate(14 36 96)"
            fill="#FEF3C7"
            stroke="#78350F"
            strokeWidth="3.5"
          />
          <ellipse
            cx="124"
            cy="96"
            rx="12"
            ry="22"
            transform="rotate(-14 124 96)"
            fill="#FEF3C7"
            stroke="#78350F"
            strokeWidth="3.5"
          />
          {/* Eyes */}
          <circle cx="64" cy="70" r="5.5" fill="#1E293B" />
          <circle cx="62" cy="68" r="2" fill="#FFFFFF" />
          <circle cx="96" cy="70" r="5.5" fill="#1E293B" />
          <circle cx="94" cy="68" r="2" fill="#FFFFFF" />
          {/* Rosy Cheeks */}
          <circle cx="52" cy="80" r="6" fill="#FDA4AF" opacity="0.75" />
          <circle cx="108" cy="80" r="6" fill="#FDA4AF" opacity="0.75" />
          {/* Red Wattle */}
          <ellipse cx="80" cy="94" rx="7" ry="9" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          {/* Yellow Beak */}
          <polygon
            points="70,78 90,78 80,90"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="3"
          />
        </svg>
      );
  }
}

export function FoodIllustration({
  food,
  className = 'w-16 h-16',
}: {
  food: FarmFoodId;
  className?: string;
}) {
  switch (food) {
    case 'apple':
      return (
        <svg viewBox="0 0 100 100" className={`${className} select-none`} aria-hidden="true">
          <path d="M50 22 Q54 10 62 12" fill="none" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <path d="M52 20 Q68 10 74 22 Q60 28 52 20 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <path
            d="M50 26 C30 22, 16 40, 20 62 C24 82, 42 90, 50 84 C58 90, 76 82, 80 62 C84 40, 70 22, 50 26 Z"
            fill="#EF4444"
            stroke="#7F1D1D"
            strokeWidth="4"
          />
          <ellipse cx="36" cy="46" rx="5" ry="10" transform="rotate(-20 36 46)" fill="#FCA5A5" opacity="0.7" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 100 100" className={`${className} select-none`} aria-hidden="true">
          <ellipse cx="50" cy="48" rx="18" ry="32" fill="#FACC15" stroke="#854D0E" strokeWidth="4" />
          <line x1="42" y1="24" x2="42" y2="70" stroke="#CA8A04" strokeWidth="2.5" />
          <line x1="50" y1="20" x2="50" y2="72" stroke="#CA8A04" strokeWidth="2.5" />
          <line x1="58" y1="24" x2="58" y2="70" stroke="#CA8A04" strokeWidth="2.5" />
          <line x1="34" y1="40" x2="66" y2="40" stroke="#CA8A04" strokeWidth="2.5" />
          <line x1="34" y1="54" x2="66" y2="54" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M32 52 Q18 68 38 84 L50 84 Z" fill="#22C55E" stroke="#14532D" strokeWidth="3.5" />
          <path d="M68 52 Q82 68 62 84 L50 84 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3.5" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 100 100" className={`${className} select-none`} aria-hidden="true">
          <path d="M50 24 Q36 8 34 18 M50 24 Q50 6 54 18 M50 24 Q64 8 66 18" fill="none" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <path
            d="M34 26 Q50 20 66 26 L54 86 Q50 92 46 86 Z"
            fill="#F97316"
            stroke="#9A3412"
            strokeWidth="4"
          />
          <line x1="40" y1="42" x2="52" y2="42" stroke="#C2410C" strokeWidth="3" strokeLinecap="round" />
          <line x1="46" y1="58" x2="58" y2="58" stroke="#C2410C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'clover':
      return (
        <svg viewBox="0 0 100 100" className={`${className} select-none`} aria-hidden="true">
          <path d="M50 54 Q52 76 62 88" fill="none" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <circle cx="36" cy="44" r="16" fill="#22C55E" stroke="#14532D" strokeWidth="3.5" />
          <circle cx="64" cy="44" r="16" fill="#22C55E" stroke="#14532D" strokeWidth="3.5" />
          <circle cx="50" cy="28" r="16" fill="#4ADE80" stroke="#14532D" strokeWidth="3.5" />
        </svg>
      );
    case 'hay':
      return (
        <svg viewBox="0 0 100 100" className={`${className} select-none`} aria-hidden="true">
          <rect x="16" y="28" width="68" height="46" rx="10" fill="#FDE047" stroke="#A16207" strokeWidth="4" />
          <line x1="34" y1="28" x2="34" y2="74" stroke="#DC2626" strokeWidth="4" />
          <line x1="66" y1="28" x2="66" y2="74" stroke="#DC2626" strokeWidth="4" />
          <line x1="22" y1="44" x2="78" y2="44" stroke="#CA8A04" strokeWidth="2.5" strokeDasharray="6 4" />
          <line x1="22" y1="58" x2="78" y2="58" stroke="#CA8A04" strokeWidth="2.5" strokeDasharray="6 4" />
        </svg>
      );
    case 'seeds':
      return (
        <svg viewBox="0 0 100 100" className={`${className} select-none`} aria-hidden="true">
          <ellipse cx="34" cy="48" rx="12" ry="18" transform="rotate(-20 34 48)" fill="#FDE68A" stroke="#78350F" strokeWidth="3.5" />
          <ellipse cx="64" cy="44" rx="12" ry="18" transform="rotate(18 64 44)" fill="#FCD34D" stroke="#78350F" strokeWidth="3.5" />
          <ellipse cx="50" cy="66" rx="12" ry="18" fill="#F59E0B" stroke="#78350F" strokeWidth="3.5" />
        </svg>
      );
  }
}

export function InteractiveBarn({
  doorsOpen,
  shaking,
  animalInside,
  peekSilhouette,
  onBarnTap,
}: {
  doorsOpen: boolean;
  shaking: boolean;
  animalInside: FarmAnimalId;
  peekSilhouette: boolean;
  onBarnTap?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onBarnTap}
      className={`relative group focus:outline-none transition-transform duration-300 ${
        shaking ? 'animate-pulse scale-[1.02]' : 'hover:scale-[1.02]'
      }`}
      aria-label="Tap the red barn doors to hear and peek at the mystery farm animal"
    >
      <svg
        viewBox="0 0 320 260"
        className="w-64 sm:w-80 h-auto drop-shadow-xl select-none"
      >
        {/* Barn Shadow */}
        <ellipse cx="160" cy="245" rx="135" ry="12" fill="#14532D" opacity="0.25" />

        {/* Main Barn Structure */}
        <polygon
          points="40,105 95,38 225,38 280,105 280,240 40,240"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="6"
        />

        {/* Vertical Barn Wood Planks */}
        <line x1="80" y1="60" x2="80" y2="240" stroke="#B91C1C" strokeWidth="3" />
        <line x1="120" y1="40" x2="120" y2="240" stroke="#B91C1C" strokeWidth="3" />
        <line x1="200" y1="40" x2="200" y2="240" stroke="#B91C1C" strokeWidth="3" />
        <line x1="240" y1="60" x2="240" y2="240" stroke="#B91C1C" strokeWidth="3" />

        {/* Gambrel Roof Trim */}
        <polyline
          points="26,112 90,32 160,14 230,32 294,112"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="26,112 90,32 160,14 230,32 294,112"
          fill="none"
          stroke="#7F1D1D"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hayloft Window */}
        <rect
          x="132"
          y="48"
          width="56"
          height="42"
          rx="6"
          fill="#451A03"
          stroke="#FFFFFF"
          strokeWidth="5"
        />
        <line x1="160" y1="48" x2="160" y2="90" stroke="#FFFFFF" strokeWidth="3" />
        <line x1="132" y1="69" x2="188" y2="69" stroke="#FFFFFF" strokeWidth="3" />

        {/* Barn Interior (Behind Doors) */}
        <rect
          x="88"
          y="112"
          width="144"
          height="128"
          rx="4"
          fill={doorsOpen ? '#FEF3C7' : '#271206'}
          stroke="#FFFFFF"
          strokeWidth="6"
        />

        {/* Golden Hay Inside Barn */}
        <path
          d="M92 236 Q125 212 160 228 Q195 210 228 236 Z"
          fill="#FACC15"
        />
      </svg>

      {/* Animal Inside the Barn Doorway */}
      <div className="absolute inset-x-0 bottom-5 flex items-center justify-center pointer-events-none">
        {(doorsOpen || peekSilhouette) && (
          <div
            className={`transition-all duration-500 ${
              doorsOpen ? 'scale-105 opacity-100' : 'scale-90 opacity-85'
            }`}
          >
            <AnimalIllustration
              animal={animalInside}
              className="w-28 h-28 sm:w-32 sm:h-32"
              mood={doorsOpen ? 'excited' : 'happy'}
              silhouette={!doorsOpen && peekSilhouette}
            />
          </div>
        )}
        {!doorsOpen && !peekSilhouette && (
          <div className="text-4xl sm:text-5xl font-black text-amber-300 animate-bounce select-none">
            ?
          </div>
        )}
      </div>

      {/* Left & Right Animated Barn Doors */}
      <div
        className="absolute left-[27.5%] right-[27.5%] top-[43%] bottom-[7.5%] pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Left Door */}
        <div
          className={`absolute inset-y-0 left-0 w-1/2 bg-red-700 border-2 border-white transition-transform duration-500 origin-left ${
            doorsOpen ? '-translate-x-[88%]' : 'translate-x-0'
          }`}
        >
          <svg viewBox="0 0 70 120" className="w-full h-full">
            <line x1="4" y1="4" x2="66" y2="116" stroke="#FFFFFF" strokeWidth="6" />
            <line x1="66" y1="4" x2="4" y2="116" stroke="#FFFFFF" strokeWidth="6" />
          </svg>
        </div>
        {/* Right Door */}
        <div
          className={`absolute inset-y-0 right-0 w-1/2 bg-red-700 border-2 border-white transition-transform duration-500 origin-right ${
            doorsOpen ? 'translate-x-[88%]' : 'translate-x-0'
          }`}
        >
          <svg viewBox="0 0 70 120" className="w-full h-full">
            <line x1="4" y1="4" x2="66" y2="116" stroke="#FFFFFF" strokeWidth="6" />
            <line x1="66" y1="4" x2="4" y2="116" stroke="#FFFFFF" strokeWidth="6" />
          </svg>
        </div>
      </div>
    </button>
  );
}
