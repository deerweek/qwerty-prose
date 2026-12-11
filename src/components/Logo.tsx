import React from 'react'

interface LogoProps {
  onClick?: () => void
}

export const Logo: React.FC<LogoProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-3 text-left focus:outline-none"
      aria-label="Qwerty Prose 首页"
    >
      <svg
        className="h-12 w-12 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 lg:h-14 lg:w-14"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="qpTop" x1="12" y1="8" x2="52" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="qpLeft" x1="8" y1="30" x2="32" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <linearGradient id="qpRight" x1="32" y1="42" x2="56" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#3730A3" />
          </linearGradient>
        </defs>
        {/* Soft drop glow */}
        <ellipse cx="32" cy="57" rx="18" ry="4" fill="#6366F1" fillOpacity="0.16" />
        {/* 3D Isometric Keycap Base */}
        <path
          d="M10 31.5L32 45L54 31.5L51 43.5C50.6 45 49.6 46.3 48.2 47.1L34.5 55.2C33 56.1 31 56.1 29.5 55.2L15.8 47.1C14.4 46.3 13.4 45 13 43.5L10 31.5Z"
          fill="url(#qpLeft)"
        />
        <path
          d="M32 45L54 31.5L51 43.5C50.6 45 49.6 46.3 48.2 47.1L34.5 55.2C33.7 55.7 32.9 55.9 32 55.9V45Z"
          fill="url(#qpRight)"
        />
        {/* 3D Isometric Keycap Top */}
        <path
          d="M29.4 9.5C31 8.5 33 8.5 34.6 9.5L51.8 20.1C54.1 21.5 54.1 24.8 51.8 26.2L34.6 36.8C33 37.8 31 37.8 29.4 36.8L12.2 26.2C9.9 24.8 9.9 21.5 12.2 20.1L29.4 9.5Z"
          fill="url(#qpTop)"
        />
        {/* Subtle isometric prose lines emblem on keycap */}
        <path
          d="M23.5 22.4L31.5 17.6L39.5 22.4"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.95"
        />
        <path
          d="M26.5 25.2L35.8 19.6"
          stroke="white"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d="M29.2 28.4L35.2 24.8"
          stroke="white"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>
      <div className="flex shrink-0 flex-col">
        <span className="whitespace-nowrap text-2xl font-bold tracking-tight text-indigo-500 transition-colors group-hover:text-indigo-600 dark:text-indigo-400 dark:group-hover:text-indigo-300 lg:text-[28px]">
          Qwerty Prose
        </span>
      </div>
    </button>
  )
}
