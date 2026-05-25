import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export function UtbkProLogoIcon({ size = 48, className = "" }: LogoProps) {
  return (
    <svg 
      id="utbkpro-logo-icon"
      width={size} 
      height={size} 
      viewBox="0 0 512 512" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} select-none`}
    >
      <defs>
        {/* Cap Gradient (Dark Navy) */}
        <linearGradient id="capGrad" x1="256" y1="40" x2="256" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f2547" />
          <stop offset="100%" stopColor="#051021" />
        </linearGradient>

        {/* U Gradient Left (Rich Royal Blue to Deep Blue) */}
        <linearGradient id="uGradLeft" x1="120" y1="200" x2="250" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="60%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* U Gradient Right Swoosh (Vibrant Cyan to Electric Blue) */}
        <linearGradient id="uGradRight" x1="380" y1="200" x2="210" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>

        {/* Book Left Page Gradient (Soft Light White/Blue) */}
        <linearGradient id="bookLeftGrad" x1="170" y1="250" x2="250" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.8" />
        </linearGradient>

        {/* Book Right Page Gradient (Soft Semitransparent Blue/White) */}
        <linearGradient id="bookRightGrad" x1="330" y1="250" x2="250" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.7" />
        </linearGradient>

        {/* Drop shadow filter for 3D depth */}
        <filter id="logoShadow" x="-10%" y="-10%" width="120%" height="120%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#06b6d4" floodOpacity="0.1" />
        </filter>
      </defs>

      <g filter="url(#logoShadow)">
        {/* 1. STYLIZED 'U' LETTERS BASE (Hugging the book inside) */}
        {/* Left Side thick bar curving down to make 'U' */}
        <path 
          d="M 180 180 
             C 180 290, 180 380, 256 380 
             C 285 380, 312 360, 318 310 
             C 325 250, 300 230, 275 250 
             C 255 266, 260 295, 275 300 
             C 281 302, 283 318, 278 322 
             C 272 328, 263 328, 256 328
             C 210 328, 215 270, 215 180
             Z" 
          fill="url(#uGradLeft)" 
        />

        {/* Right Swoosh Curve wrapping upwards */}
        <path 
          d="M 256 380 
             C 330 380, 332 290, 332 180 
             L 300 180
             C 300 250, 300 310, 278 322
             C 270 326, 262 315, 258 310
             C 245 292, 240 270, 256 250
             C 278 225, 305 240, 290 310
             C 285 330, 270 345, 256 345
             Z" 
          fill="url(#uGradRight)" 
        />

        {/* Extra smooth overlay for cohesive bottom curve */}
        <path
          d="M 180 250
             C 180 340, 210 380, 256 380
             C 302 380, 332 340, 332 250
             C 332 310, 302 350, 256 350
             C 210 350, 180 310, 180 250
             Z"
          fill="#1d4ed8"
          opacity="0.3"
        />

        {/* 2. OPEN BOOK IN CENTER OF 'U' */}
        {/* Left page */}
        <path 
          d="M 250 340 
             L 205 320 
             C 200 290, 200 220, 205 210 
             L 250 235 
             Z" 
          fill="url(#bookLeftGrad)" 
        />
        {/* Right page */}
        <path 
          d="M 256 340 
             L 301 320 
             C 306 290, 306 220, 301 210 
             L 256 235 
             Z" 
          fill="url(#bookRightGrad)" 
        />
        {/* Book spine details */}
        <path 
          d="M 250 235 L 250 340 L 256 340 L 256 235 Z" 
          fill="#93c5fd" 
          opacity="0.7"
        />

        {/* 3. SHARP GRADUATION CAP AT THE TOP */}
        {/* Diamond cap top */}
        <path 
          d="M 256 70 
             L 410 120 
             L 256 170 
             L 102 120 
             Z" 
          fill="url(#capGrad)" 
          stroke="#1e3a8a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Skull-cap base band (Under Cap) */}
        <path 
          d="M 175 142 
             C 175 180, 337 180, 337 142 
             L 320 152 
             C 320 185, 192 185, 192 152 
             Z" 
          fill="#0f172a" 
        />

        {/* Hanging Tassel */}
        <path 
          d="M 256 120
             L 380 135
             L 395 180
             C 395 195, 399 200, 395 205
             C 391 200, 391 190, 395 180" 
          stroke="#1e40af" 
          strokeWidth="3" 
          strokeLinecap="round" 
          fill="none" 
        />
        {/* Tassel bead / ring and brush */}
        <circle cx="395" cy="180" r="3.5" fill="#3b82f6" />
        <path 
          d="M 392 181
             L 395 208
             L 398 181
             Z" 
          fill="#3b82f6" 
        />
      </g>
    </svg>
  );
}

interface FullLogoProps extends LogoProps {
  layout?: 'horizontal' | 'vertical';
  theme?: 'dark' | 'light';
}

export function UtbkProLogoFull({ 
  size = 40, 
  layout = 'horizontal', 
  theme = 'dark', 
  className = "" 
}: FullLogoProps) {
  const isHorizontal = layout === 'horizontal';
  const isDark = theme === 'dark';

  return (
    <div className={`flex ${isHorizontal ? 'flex-row items-center gap-3' : 'flex-col items-center gap-2'} ${className}`}>
      <UtbkProLogoIcon size={size} />
      
      <div className={`flex flex-col ${isHorizontal ? 'text-left' : 'text-center'}`}>
        <span className={`font-black tracking-tight leading-none font-sans ${isHorizontal ? 'text-base' : 'text-xl'} ${isDark ? 'text-white' : 'text-slate-900'}`}>
          UTBK<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-black">PRO</span>
        </span>
        <span className={`font-mono font-bold tracking-widest uppercase mt-0.5 ${isHorizontal ? 'text-[9px] scale-95 origin-left' : 'text-[11px]'} ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          SIMULATOR CBT
        </span>
      </div>
    </div>
  );
}
