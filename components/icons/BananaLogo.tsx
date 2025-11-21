import React from 'react';

export const BananaLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="logo-bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4f46e5" />
        <stop offset="100%" stopColor="#7c3aed" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="20" fill="url(#logo-bg-gradient)" />
    <path
      d="M78.5,56.5 C78.5,56.5 73,39.5 63,33.5 C53,27.5 44.5,32 44.5,32 C44.5,32 47,22.5 41.5,19 C36,15.5 29,21.5 29,21.5 C29,21.5 22.5,41.5 27,51.5 C31.5,61.5 35.5,81 35.5,81 L49,81 C49,81 48,64 53,58 C58,52 69,53.5 69,53.5 L78.5,56.5 Z"
      fill="#FBBF24"
      stroke="#F59E0B"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <path
      d="M44.5,32 C44.5,32 52.5,35 56.5,44.5 C60.5,54 53,58 53,58"
      fill="none"
      stroke="#F59E0B"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);