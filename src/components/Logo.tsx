import React from 'react';

interface LogoProps {
  size?: number;
}

export const LogoMark: React.FC<LogoProps> = ({ size = 38 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="12" fill="#133A2B" />
    <path
      d="M8.5 26C11.5 17.5 16 13.5 20 13.5C24 13.5 28.5 17.5 31.5 26"
      stroke="#9BE055"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M12.5 26H27.5"
      stroke="rgba(250,246,238,0.28)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="9.2" cy="26" r="3" fill="#FAF6EE" />
    <circle cx="30.8" cy="26" r="3" fill="#E87A3A" />
    <path
      d="M20 13.5C20 10.1 22.8 7.8 26.2 8C26 11.4 23.4 13.7 20 13.5Z"
      fill="#9BE055"
    />
  </svg>
);
