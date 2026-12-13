import type React from "react";

export const SubscriptionLimitWarningIcon: React.FC = () => (
  <svg
    fill="none"
    height="74"
    viewBox="0 0 74 74"
    width="74"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Subscription limit warning</title>
    <g filter="url(#filter0_i_2_2)">
      <circle
        className="text-danger-400"
        cx="37"
        cy="37"
        fill="currentColor"
        r="27.75"
        stroke="currentColor"
        strokeWidth="6"
      />
    </g>
    <path
      className="text-inverted-fg"
      d="M41.628 18.914L40.57 40.856H32.888L31.83 18.914H41.628ZM36.752 53.368C35.1573 53.368 33.8693 52.9387 32.888 52.08C31.9373 51.1907 31.462 50.0713 31.462 48.722C31.462 47.3727 31.9373 46.2533 32.888 45.364C33.8693 44.4747 35.1573 44.03 36.752 44.03C38.316 44.03 39.5733 44.4747 40.524 45.364C41.5053 46.2533 41.996 47.3727 41.996 48.722C41.996 50.0407 41.5053 51.1447 40.524 52.034C39.5733 52.9233 38.316 53.368 36.752 53.368Z"
      fill="currentColor"
    />
    <defs>
      <filter
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
        height="74"
        id="filter0_i_2_2"
        width="74"
        x="0"
        y="0"
      >
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feBlend
          in="SourceGraphic"
          in2="BackgroundImageFix"
          mode="normal"
          result="shape"
        />
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        />
        <feOffset />
        <feGaussianBlur stdDeviation="11" />
        <feComposite in2="hardAlpha" k2="-1" k3="1" operator="arithmetic" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend in2="shape" mode="normal" result="effect1_innerShadow_2_2" />
      </filter>
    </defs>
  </svg>
);
