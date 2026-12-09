import React from 'react';

/**
 * Home-screen icon artwork, drawn as SVG so it stays sharp at every size and
 * ships with no binary assets. Each tile follows Apple's construction: a flat
 * vertical gradient ground, then a single white glyph built from simple solids
 * with the same optical weight across the grid. The squircle mask in
 * IconSurface clips every one to the same continuous-curve silhouette.
 *
 * `bg` is the full-bleed CSS gradient; `Svg` draws the glyph on a 72x72 viewBox.
 */

export interface IconArt {
  bg: string;
  Svg: React.FC;
}

const svgProps = {
  viewBox: '0 0 72 72',
  width: '100%',
  height: '100%',
  'aria-hidden': true
} as const;

/* ------------------------------------------------------------------ Mail */

const MailSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="11" y="21.5" width="50" height="30" rx="5.5" fill="#ffffff" />
    <path
      d="M13.5 25.5 36 42.5 58.5 25.5"
      fill="none"
      stroke="#3F9BE0"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ----------------------------------------------------------------- Notes */

const NotesSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="0" y="0" width="72" height="16" fill="#F6C445" />
    <g fill="#D7D7DC">
      <rect x="16" y="27" width="40" height="3.4" rx="1.7" />
      <rect x="16" y="36.5" width="40" height="3.4" rx="1.7" />
      <rect x="16" y="46" width="40" height="3.4" rx="1.7" />
      <rect x="16" y="55.5" width="24" height="3.4" rx="1.7" />
    </g>
  </svg>
);

/* -------------------------------------------------------------- Calendar */

const CalendarSvg: React.FC = () => {
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  return (
    <svg {...svgProps}>
      <text
        x="36"
        y="26"
        textAnchor="middle"
        fill="#FF3B30"
        fontSize="12.5"
        fontWeight="600"
        letterSpacing="0.6"
        fontFamily="-apple-system, system-ui, sans-serif"
      >
        {weekday}
      </text>
      <text
        x="36"
        y="58"
        textAnchor="middle"
        fill="#1C1C1E"
        fontSize="34"
        fontWeight="300"
        fontFamily="-apple-system, system-ui, sans-serif"
      >
        {now.getDate()}
      </text>
    </svg>
  );
};

/* ---------------------------------------------------------------- Photos */

const PHOTOS_HUES = [
  '#FFD60A',
  '#FF9F0A',
  '#FF375F',
  '#BF5AF2',
  '#5E5CE6',
  '#0A84FF',
  '#32D74B',
  '#A8E063'
];

const PhotosSvg: React.FC = () => (
  <svg {...svgProps}>
    {PHOTOS_HUES.map((hue, index) => (
      <ellipse
        key={hue}
        cx="36"
        cy="21"
        rx="6.2"
        ry="14"
        fill={hue}
        opacity="0.88"
        transform={`rotate(${index * 45} 36 36)`}
      />
    ))}
    <circle cx="36" cy="36" r="4.2" fill="#ffffff" />
  </svg>
);

/* ---------------------------------------------------------------- Camera */

const CameraSvg: React.FC = () => (
  <svg {...svgProps}>
    {/* Body, hump, lens and flash: the four solids Apple's camera is made of. */}
    <rect x="23" y="15" width="26" height="9" rx="3" fill="#E6E6EB" />
    <rect x="8" y="22" width="56" height="36" rx="7" fill="#F2F2F5" />
    <circle cx="36" cy="40" r="14.5" fill="#4A4A50" />
    <circle cx="36" cy="40" r="10.5" fill="#1C1C1E" />
    <circle cx="31.5" cy="35.5" r="3.4" fill="#8A93A3" opacity="0.75" />
    <circle cx="57" cy="29" r="2.4" fill="#FFD60A" />
  </svg>
);

/* ------------------------------------------------------------- Favorites */

const FavoritesSvg: React.FC = () => (
  <svg {...svgProps}>
    <path
      d="M36 55.5C35.4 55.5 34.9 55.3 34.4 54.9 26.9 48.6 19.6 41.9 18.2 34.4 17 27.9 20.8 22.4 26.6 21.2 30.6 20.4 34.2 22.4 36 25.9 37.8 22.4 41.4 20.4 45.4 21.2 51.2 22.4 55 27.9 53.8 34.4 52.4 41.9 45.1 48.6 37.6 54.9 37.1 55.3 36.6 55.5 36 55.5Z"
      fill="#ffffff"
    />
  </svg>
);

/* ----------------------------------------------------------------- Music */

const MusicSvg: React.FC = () => (
  <svg {...svgProps}>
    <path d="M26 20.5 52 16 52 24.5 26 29Z" fill="#ffffff" />
    <rect x="26" y="21" width="4.4" height="30" fill="#ffffff" />
    <rect x="47.6" y="16.5" width="4.4" height="30" fill="#ffffff" />
    <ellipse cx="24" cy="51.5" rx="7.4" ry="5.6" fill="#ffffff" />
    <ellipse cx="45.6" cy="47" rx="7.4" ry="5.6" fill="#ffffff" />
  </svg>
);

/* ------------------------------------------------------------------ Maps */

const MapsSvg: React.FC = () => (
  <svg {...svgProps}>
    <path d="M4 54C20 48 27 33 39 27 49 22 58 21 70 23" fill="none" stroke="#4FB0F5" strokeWidth="6" strokeLinecap="round" />
    <path d="M6 64C22 56 32 46 44 38 54 32 62 31 70 33" fill="none" stroke="#FFC24A" strokeWidth="6" strokeLinecap="round" />
    <path d="M40 22c-7.2 0-13 5.4-13 12 0 8.6 13 20 13 20s13-11.4 13-20c0-6.6-5.8-12-13-12z" fill="#FF3B30" />
    <circle cx="40" cy="34" r="4.6" fill="#ffffff" />
  </svg>
);

/* -------------------------------------------------------------- Settings */

const SettingsSvg: React.FC = () => (
  <svg {...svgProps}>
    <g fill="#F2F2F5">
      {Array.from({ length: 12 }).map((_, index) => (
        <rect
          key={index}
          x="32.4"
          y="6.5"
          width="7.2"
          height="14"
          rx="2.8"
          transform={`rotate(${index * 30} 36 36)`}
        />
      ))}
      <circle cx="36" cy="36" r="20.5" />
    </g>
    <circle cx="36" cy="36" r="9.5" fill="#6E6E76" />
  </svg>
);

/* ---------------------------------------------------------------- Safari */

const SafariSvg: React.FC = () => (
  <svg {...svgProps}>
    <circle cx="36" cy="36" r="28" fill="#1B8AF0" />
    <circle cx="36" cy="36" r="23.5" fill="#F7FAFD" />
    {Array.from({ length: 8 }).map((_, index) => (
      <rect
        key={index}
        x="35.5"
        y="15.5"
        width="1"
        height="3.4"
        rx="0.5"
        fill="#A9B7C6"
        transform={`rotate(${index * 45} 36 36)`}
      />
    ))}
    <g transform="rotate(45 36 36)">
      <polygon points="36,16.5 40.4,36 31.6,36" fill="#FF453A" />
      <polygon points="36,55.5 40.4,36 31.6,36" fill="#C9CCD4" />
    </g>
    <circle cx="36" cy="36" r="2" fill="#8F97A5" />
  </svg>
);

/* ----------------------------------------------------------------- Phone */

const PhoneSvg: React.FC = () => (
  <svg {...svgProps}>
    <path
      d="M19 13.5c-5.4 1.9-8 8.6-5.2 16.8 3.6 10.6 14.4 21.4 25 25 8.2 2.8 14.9.2 16.8-5.2l.9-2.6c.8-2.3-.4-4.8-2.7-5.6l-8-2.7c-2.1-.7-4.4.2-5.5 2.1l-1.2 2.1c-3.6-1.9-8.9-7.2-10.8-10.8l2.1-1.2c1.9-1.1 2.8-3.4 2.1-5.5l-2.7-8c-.8-2.3-3.3-3.5-5.6-2.7z"
      fill="#ffffff"
    />
  </svg>
);

/* ----------------------------------------------------------------- Videos */

const VideosSvg: React.FC = () => (
  <svg {...svgProps}>
    {/* Apple TV: the wordmark, not a play triangle. */}
    <text
      x="36"
      y="47"
      textAnchor="middle"
      fill="#ffffff"
      fontSize="30"
      fontWeight="600"
      letterSpacing="-1.5"
      fontFamily="-apple-system, system-ui, sans-serif"
    >
      tv
    </text>
  </svg>
);

/* ---------------------------------------------------------------- Gallery */

const GallerySvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="12" y="17" width="48" height="38" rx="6" fill="#ffffff" />
    <circle cx="25" cy="29" r="4.4" fill="#FFD60A" />
    <path d="M16 51 30 35.5 40.5 46 47 39.5 56 51Z" fill="#35C46F" />
  </svg>
);

/* ------------------------------------------------------------------ Games */

const GamesSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="12" y="25" width="48" height="20" rx="10" fill="#ffffff" />
    <circle cx="18" cy="46" r="7.5" fill="#ffffff" />
    <circle cx="54" cy="46" r="7.5" fill="#ffffff" />
    <g fill="#2B3FCB">
      <rect x="19.6" y="30.6" width="4.4" height="12" rx="1.8" />
      <rect x="15.8" y="34.4" width="12" height="4.4" rx="1.8" />
      <circle cx="45.4" cy="32.6" r="2.6" />
      <circle cx="51.6" cy="37.6" r="2.6" />
    </g>
  </svg>
);

/* ------------------------------------------------------------------ Trash */

const TrashSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="29" y="10.5" width="14" height="4.2" rx="2.1" fill="#ffffff" />
    <rect x="15" y="17" width="42" height="5.6" rx="2.8" fill="#ffffff" />
    <path d="M20 26h32l-3.4 31.4c-.2 2.1-1.9 3.6-4 3.6H27.4c-2.1 0-3.8-1.5-4-3.6z" fill="#ffffff" />
    <g fill="#9A9AA2">
      <rect x="29" y="32" width="2.6" height="22" rx="1.3" />
      <rect x="34.7" y="32" width="2.6" height="22" rx="1.3" />
      <rect x="40.4" y="32" width="2.6" height="22" rx="1.3" />
    </g>
  </svg>
);

/* ------------------------------------------------------------ System info */

const SystemInfoSvg: React.FC = () => (
  <svg {...svgProps}>
    <g stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round">
      {[28, 36, 44].map((coord) => (
        <g key={`v${coord}`}>
          <line x1={coord} y1="14" x2={coord} y2="20" />
          <line x1={coord} y1="52" x2={coord} y2="58" />
          <line x1="14" y1={coord} x2="20" y2={coord} />
          <line x1="52" y1={coord} x2="58" y2={coord} />
        </g>
      ))}
    </g>
    <rect x="21" y="21" width="30" height="30" rx="5.5" fill="#ffffff" />
    <rect x="29" y="29" width="14" height="14" rx="3.5" fill="#3A4BD0" />
  </svg>
);

/* -------------------------------------------------------------- Recruiter */

const RecruiterSvg: React.FC = () => (
  <svg {...svgProps}>
    <path d="M27 26v-4.5a4.6 4.6 0 0 1 4.6-4.6h8.8a4.6 4.6 0 0 1 4.6 4.6V26" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
    <rect x="13" y="25.5" width="46" height="28" rx="5" fill="#ffffff" />
    <rect x="32.6" y="35" width="6.8" height="5.4" rx="1.8" fill="#1B2338" />
  </svg>
);

/* --------------------------------------------------------------- Projects */

const ProjectsSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="28.5" y="14.5" width="16" height="16" rx="3" fill="#ffffff" />
    <rect x="14.5" y="37.5" width="16" height="16" rx="3" fill="#ffffff" opacity="0.88" />
    <rect x="42.5" y="37.5" width="16" height="16" rx="3" fill="#ffffff" opacity="0.7" />
  </svg>
);

/* ----------------------------------------------------------------- Resume */

const ResumeSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="19" y="12" width="34" height="48" rx="4" fill="#ffffff" />
    <path d="M43 12 53 22H43Z" fill="#E9CFC2" />
    <rect x="25" y="26" width="14" height="3.4" rx="1.7" fill="#F04E23" />
    <g fill="#C9C9D1">
      <rect x="25" y="34.5" width="22" height="2.6" rx="1.3" />
      <rect x="25" y="40.5" width="22" height="2.6" rx="1.3" />
      <rect x="25" y="46.5" width="15" height="2.6" rx="1.3" />
    </g>
  </svg>
);

/* ---------------------------------------------------------------- Chatbot */

const ChatbotSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="13" y="22" width="46" height="29" rx="10.5" fill="#ffffff" />
    <path d="M23 50.5 20 60 34 51Z" fill="#ffffff" />
    <g fill="#0FA3B1">
      <circle cx="27" cy="36.5" r="2.8" />
      <circle cx="36" cy="36.5" r="2.8" />
      <circle cx="45" cy="36.5" r="2.8" />
    </g>
  </svg>
);

/* ------------------------------------------------------------------ About */

const AboutSvg: React.FC = () => (
  <svg {...svgProps}>
    <circle cx="36" cy="26" r="10" fill="#ffffff" />
    <path d="M16 56c1.6-13.4 9-18.5 20-18.5S54.4 42.6 56 56a1.6 1.6 0 0 1-1.6 1.8H17.6A1.6 1.6 0 0 1 16 56Z" fill="#ffffff" />
  </svg>
);

/* ----------------------------------------------------------------- Skills */

const SkillsSvg: React.FC = () => (
  <svg {...svgProps}>
    <g stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round">
      <line x1="36" y1="7.5" x2="36" y2="13" />
      <line x1="18.5" y1="13.5" x2="22.5" y2="17.5" />
      <line x1="53.5" y1="13.5" x2="49.5" y2="17.5" />
      <line x1="11" y1="28" x2="16.5" y2="29.5" />
      <line x1="61" y1="28" x2="55.5" y2="29.5" />
    </g>
    <circle cx="36" cy="31.5" r="13" fill="#FFE873" />
    <path d="M30.5 41.5q-1.4 4.6 0 7.5M41.5 41.5q1.4 4.6 0 7.5" fill="none" stroke="#FFE873" strokeWidth="2.8" strokeLinecap="round" />
    <rect x="30.5" y="46.5" width="11" height="4.2" rx="2.1" fill="#ffffff" />
    <rect x="32" y="52.5" width="8" height="4.2" rx="2.1" fill="#ffffff" />
  </svg>
);

/* -------------------------------------------------------------- Experience */

const ExperienceSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="20" y="12" width="32" height="48" rx="3" fill="#ffffff" />
    <g fill="#6E4218">
      {[21, 29, 37].map((y) =>
        [25, 33, 41].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" rx="1.2" />)
      )}
    </g>
    <path d="M32 49h8v11h-8z" fill="#6E4218" />
  </svg>
);

/* ---------------------------------------------------------- Certifications */

const CertificationsSvg: React.FC = () => (
  <svg {...svgProps}>
    <polygon points="27,36 20.5,59 30,52.5 34.5,59" fill="#FF453A" />
    <polygon points="45,36 51.5,59 42,52.5 37.5,59" fill="#D92A20" />
    <circle cx="36" cy="27" r="14" fill="#FFF3D6" stroke="#E8A33D" strokeWidth="2.6" />
    <polygon
      points="36,17.5 38.5,23.2 44.6,23.7 39.9,27.7 41.4,33.6 36,30.4 30.6,33.6 32.1,27.7 27.4,23.7 33.5,23.2"
      fill="#E8A33D"
    />
  </svg>
);

/* ------------------------------------------------------------- Education */

const EducationSvg: React.FC = () => (
  <svg {...svgProps}>
    <polygon points="36,16 61,27.5 36,39 11,27.5" fill="#ffffff" />
    <path d="M24.5 33v9.5c0 4.8 23 4.8 23 0V33l-11.5 5Z" fill="#ffffff" />
    <line x1="53" y1="30.5" x2="53" y2="45" stroke="#FFD60A" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="53" cy="47.5" r="2.8" fill="#FFD60A" />
  </svg>
);

/* --------------------------------------------------------------- Contact */

const ContactSvg: React.FC = () => (
  <svg {...svgProps}>
    {/* Apple Contacts: a person card, not a paper plane. */}
    <circle cx="36" cy="27" r="10" fill="#8E8E93" />
    <path d="M16 56c1.6-13.4 9-18.5 20-18.5S54.4 42.6 56 56a1.6 1.6 0 0 1-1.6 1.8H17.6A1.6 1.6 0 0 1 16 56Z" fill="#8E8E93" />
  </svg>
);

/* ------------------------------------------------------------ Files/Finder */

const FinderSvg: React.FC = () => (
  <svg {...svgProps}>
    {/* iOS Files: a blue folder with the tab on the left. */}
    <path d="M12 22h18.5l4.5 5.5H60c2.8 0 5 2.2 5 5V53c0 2.8-2.2 5-5 5H12c-2.8 0-5-2.2-5-5V27c0-2.8 2.2-5 5-5Z" fill="#2F8FE8" />
    <path d="M7 34h58v19c0 2.8-2.2 5-5 5H12c-2.8 0-5-2.2-5-5Z" fill="#5AB0F7" />
  </svg>
);

/* ---------------------------------------------------------------- art map */

export const APP_ICON_ART: Record<string, IconArt> = {
  mail: { bg: 'linear-gradient(180deg, #3DB3FF 0%, #0A63D6 100%)', Svg: MailSvg },
  notes: { bg: 'linear-gradient(180deg, #FDFDF9 0%, #F2F2EC 100%)', Svg: NotesSvg },
  calendar: { bg: 'linear-gradient(180deg, #FFFFFF 0%, #F0F0F3 100%)', Svg: CalendarSvg },
  photos: { bg: 'linear-gradient(180deg, #FFFFFF 0%, #EFEFF2 100%)', Svg: PhotosSvg },
  camera: { bg: 'linear-gradient(180deg, #9A9AA1 0%, #5C5C63 100%)', Svg: CameraSvg },
  favorites: { bg: 'linear-gradient(180deg, #FF6B85 0%, #DC1F55 100%)', Svg: FavoritesSvg },
  music: { bg: 'linear-gradient(180deg, #FB5A72 0%, #FA244C 100%)', Svg: MusicSvg },
  maps: { bg: 'linear-gradient(180deg, #EAF7EA 0%, #D6EED8 100%)', Svg: MapsSvg },
  settings: { bg: 'linear-gradient(180deg, #A0A0A8 0%, #5A5A60 100%)', Svg: SettingsSvg },
  safari: { bg: 'linear-gradient(180deg, #FBFDFF 0%, #E7EFF7 100%)', Svg: SafariSvg },
  phone: { bg: 'linear-gradient(180deg, #5BF675 0%, #12A72C 100%)', Svg: PhoneSvg },
  videos: { bg: 'linear-gradient(180deg, #2C2C2E 0%, #000000 100%)', Svg: VideosSvg },
  gallery: { bg: 'linear-gradient(180deg, #5AC8FA 0%, #0A84FF 100%)', Svg: GallerySvg },
  games: { bg: 'linear-gradient(180deg, #5B7BFF 0%, #2B3FCB 100%)', Svg: GamesSvg },
  trash: { bg: 'linear-gradient(180deg, #C2C2C9 0%, #86868E 100%)', Svg: TrashSvg },
  systeminfo: { bg: 'linear-gradient(180deg, #7382F9 0%, #3A4BD0 100%)', Svg: SystemInfoSvg },
  recruiter: { bg: 'linear-gradient(180deg, #3A4A6B 0%, #1B2338 100%)', Svg: RecruiterSvg },
  projects: { bg: 'linear-gradient(180deg, #8A64F8 0%, #4B2BC7 100%)', Svg: ProjectsSvg },
  resume: { bg: 'linear-gradient(180deg, #FF8A5C 0%, #EA4520 100%)', Svg: ResumeSvg },
  chatbot: { bg: 'linear-gradient(180deg, #2CD9C6 0%, #0FA3B1 100%)', Svg: ChatbotSvg },
  about: { bg: 'linear-gradient(180deg, #5AC8FA 0%, #0A84FF 100%)', Svg: AboutSvg },
  skills: { bg: 'linear-gradient(180deg, #C86DD7 0%, #7B2FD0 100%)', Svg: SkillsSvg },
  experience: { bg: 'linear-gradient(180deg, #B07A45 0%, #6E4218 100%)', Svg: ExperienceSvg },
  certifications: { bg: 'linear-gradient(180deg, #F7B733 0%, #D67B00 100%)', Svg: CertificationsSvg },
  education: { bg: 'linear-gradient(180deg, #6E6CF0 0%, #362BB8 100%)', Svg: EducationSvg },
  contact: { bg: 'linear-gradient(180deg, #FBFBFC 0%, #E6E6EA 100%)', Svg: ContactSvg },
  finder: { bg: 'linear-gradient(180deg, #FFFFFF 0%, #EDEDF1 100%)', Svg: FinderSvg }
};
