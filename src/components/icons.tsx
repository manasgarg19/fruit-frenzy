/**
 * Hand-drawn UI icons. They size to the surrounding font-size (1em) and take
 * the current text colour, so they slot into buttons without extra styling.
 */
import type { ReactNode, SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'>;

function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

const stroke = { stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const PlayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 4.8v14.4a1.2 1.2 0 0 0 1.8 1l11.4-7.2a1.2 1.2 0 0 0 0-2L8.8 3.8A1.2 1.2 0 0 0 7 4.8z" fill="currentColor" />
  </Icon>
);

export const SoundOnIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" {...stroke} strokeWidth={2} />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" {...stroke} />
  </Icon>
);

export const SoundOffIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" {...stroke} strokeWidth={2} />
    <path d="M16 9.5l5 5M21 9.5l-5 5" {...stroke} />
  </Icon>
);

export const GearIcon = (p: IconProps) => (
  <Icon {...p}>
    <path
      d="M12 2.8l1.6 2.3 2.7-.7.6 2.7 2.7.6-.7 2.7 2.3 1.6-2.3 1.6.7 2.7-2.7.6-.6 2.7-2.7-.7L12 21.2l-1.6-2.3-2.7.7-.6-2.7-2.7-.6.7-2.7L2.8 12l2.3-1.6-.7-2.7 2.7-.6.6-2.7 2.7.7z"
      fill="currentColor"
      {...stroke}
      strokeWidth={1.6}
    />
    <circle cx="12" cy="12" r="3.2" fill="var(--icon-hole, #fff)" />
  </Icon>
);

export const QuestionIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 9.2a3 3 0 1 1 4.4 2.6c-.9.5-1.4 1.1-1.4 2.1v.6" {...stroke} strokeWidth={3} />
    <circle cx="12" cy="18.6" r="1.7" fill="currentColor" />
  </Icon>
);

export const BackIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14.5 5.5L8 12l6.5 6.5" {...stroke} strokeWidth={3.4} />
  </Icon>
);

export const TrophyIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="#ffc21a" stroke="#d98a00" strokeWidth={1.4} />
    <path d="M7 5.5H4.2a3.2 3.2 0 0 0 3.6 4.4M17 5.5h2.8a3.2 3.2 0 0 1-3.6 4.4" stroke="#d98a00" strokeWidth={1.8} strokeLinecap="round" />
    <path d="M10.5 13.2h3l.6 3.8h-4.2z" fill="#ffb300" />
    <rect x="7.5" y="17" width="9" height="3.5" rx="1.2" fill="#a0612a" />
    <path d="M9.4 5.6v2.6" stroke="#fff6c4" strokeWidth={1.6} strokeLinecap="round" />
  </Icon>
);

export const HeartIcon = ({ empty = false, ...p }: IconProps & { readonly empty?: boolean }) => (
  <Icon {...p}>
    <path
      d="M12 20.5s-8.5-5.1-8.5-11A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.7c0 5.9-8.5 11-8.5 11z"
      fill={empty ? 'rgba(59, 37, 80, 0.18)' : '#ff4d6d'}
      stroke={empty ? 'rgba(255, 255, 255, 0.85)' : '#c9184a'}
      strokeWidth={1.4}
    />
    {!empty && <ellipse cx="8.2" cy="9.6" rx="1.6" ry="2.2" fill="#fff" opacity={0.55} transform="rotate(-25 8.2 9.6)" />}
  </Icon>
);

export const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="13" r="8.5" fill="#fff" stroke="#8e5cf7" strokeWidth={2.4} />
    <path d="M12 8.5V13l3 2" stroke="#3b2550" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M9.5 2.5h5" stroke="#8e5cf7" strokeWidth={2.4} strokeLinecap="round" />
  </Icon>
);

export const HandIcon = (p: IconProps) => (
  <Icon {...p}>
    <path
      d="M9 11V4.8a1.6 1.6 0 0 1 3.2 0V10l.1-1.4a1.6 1.6 0 0 1 3.1.3v1.6a1.6 1.6 0 0 1 3.1.4v4.6a6 6 0 0 1-6 6h-.8a6 6 0 0 1-4.6-2.2l-2.6-3.2a1.7 1.7 0 0 1 2.4-2.4L9 15.5z"
      fill="#ffe0c2"
      stroke="#3b2550"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </Icon>
);

export const PauseIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="6" y="5" width="4.2" height="14" rx="1.6" fill="currentColor" />
    <rect x="13.8" y="5" width="4.2" height="14" rx="1.6" fill="currentColor" />
  </Icon>
);

export const RestartIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.5 12a6.5 6.5 0 1 0 2-4.7" {...stroke} strokeWidth={3} />
    <path d="M5 3.8v4.6h4.6" {...stroke} strokeWidth={3} />
  </Icon>
);

export const HomeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 11.2L12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-3.8v-5.2H9.3v5.2H5.5A1.5 1.5 0 0 1 4 19z" fill="currentColor" />
  </Icon>
);

export const StarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path
      d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"
      fill="#ffd23f"
      stroke="#e09a00"
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
    <path d="M9.6 8.8l1.2-2.3" stroke="#fff6c4" strokeWidth={1.4} strokeLinecap="round" />
  </Icon>
);
