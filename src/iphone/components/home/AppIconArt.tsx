import React from 'react';

/**
 * Original home-screen icon artwork. Every glyph here is hand-drawn vector art
 * written for this project in a flat iOS-like visual language — no third-party
 * or vendor icon assets are embedded. The squircle mask in IconSurface clips
 * each tile to the same continuous-curve silhouette as the rest of the OS.
 *
 * `bg` is a full-bleed CSS gradient; `Svg` draws the glyph on a 72x72 viewBox.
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

const MailSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="13" y="23" width="46" height="28" rx="4" fill="#ffffff" />
    <path d="M14 25 L36 41 L58 25" fill="none" stroke="#7db4e8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NotesSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="12" y="12" width="48" height="9" fill="#E9A500" opacity="0.55" />
    {[27, 35, 43, 51].map((y) => (
      <rect key={y} x="19" y={y} width={y === 51 ? 22 : 34} height="2.6" rx="1.3" fill="#ffffff" opacity="0.92" />
    ))}
  </svg>
);

const CalendarSvg: React.FC = () => {
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  return (
    <svg {...svgProps}>
      <text x="36" y="27" textAnchor="middle" fill="#FF3B30" fontSize="12" fontWeight="700" fontFamily="inherit">
        {weekday}
      </text>
      <text x="36" y="55" textAnchor="middle" fill="#1c1c1e" fontSize="31" fontWeight="500" fontFamily="inherit">
        {now.getDate()}
      </text>
    </svg>
  );
};

const PHOTOS_HUES = ['#FFD60A', '#FF9F0A', '#FF375F', '#BF5AF2', '#5E5CE6', '#0A84FF', '#30D158', '#A8E063'];
const PhotosSvg: React.FC = () => (
  <svg {...svgProps}>
    {PHOTOS_HUES.map((hue, i) => (
      <g key={hue} transform={`rotate(${i * 45} 36 36)`}>
        <ellipse cx="36" cy="22.5" rx="5.4" ry="12" fill={hue} opacity="0.95" />
      </g>
    ))}
    <circle cx="36" cy="36" r="4.5" fill="#ffffff" />
  </svg>
);

const CameraSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="26" y="12" width="20" height="7" rx="3.5" fill="#ececf1" />
    <circle cx="36" cy="40" r="17" fill="#f4f4f6" />
    <circle cx="36" cy="40" r="11.5" fill="#2a2a2f" />
    <circle cx="32" cy="36" r="3.4" fill="#66738a" />
    <circle cx="42" cy="44" r="1.8" fill="#454a58" />
  </svg>
);

const FavoritesSvg: React.FC = () => (
  <svg {...svgProps}>
    <path
      d="M36 54 C 21 43 15 33 21 25.5 C 26 19.5 33.5 22.5 36 27 C 38.5 22.5 46 19.5 51 25.5 C 57 33 51 43 36 54 Z"
      fill="#ffffff"
    />
  </svg>
);

const MusicSvg: React.FC = () => (
  <svg {...svgProps}>
    <path d="M27 21 L51 16.5 L51 24.5 L27 29 Z" fill="#FA244C" />
    <rect x="25" y="22" width="4.2" height="30" fill="#FA244C" />
    <rect x="46.8" y="17.5" width="4.2" height="30" fill="#FA244C" />
    <ellipse cx="24" cy="52" rx="7.5" ry="5.6" fill="#FA244C" />
    <ellipse cx="46" cy="48" rx="7.5" ry="5.6" fill="#FA244C" />
  </svg>
);

const MapsSvg: React.FC = () => (
  <svg {...svgProps}>
    <path d="M6 52 C 22 46 28 32 40 26 C 50 21 58 20 68 22" fill="none" stroke="#4FB0F5" strokeWidth="6" strokeLinecap="round" />
    <path d="M10 62 C 26 54 34 44 46 36 C 56 30 62 30 68 32" fill="none" stroke="#FFC24A" strokeWidth="6" strokeLinecap="round" />
    <path d="M40 24 c-6.8 0-12 5-12 11 c0 8 12 18 12 18 s12-10 12-18 c0-6-5.2-11-12-11 z" fill="#FF3B30" />
    <circle cx="40" cy="35" r="4.4" fill="#ffffff" />
  </svg>
);

const SettingsSvg: React.FC = () => (
  <svg {...svgProps}>
    <g fill="#f2f2f5">
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x="32.6" y="8.5" width="6.8" height="16" rx="2.4" transform={`rotate(${i * 45} 36 36)`} />
      ))}
      <circle cx="36" cy="36" r="19" />
    </g>
    <circle cx="36" cy="36" r="9" fill="#63636a" />
  </svg>
);

const SafariSvg: React.FC = () => (
  <svg {...svgProps}>
    <circle cx="36" cy="36" r="27" fill="#1183EE" />
    <circle cx="36" cy="36" r="22.5" fill="#f5f8fd" />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x="35.4" y="15.6" width="1.2" height="3.6" rx="0.6" fill="#9fb4c8" transform={`rotate(${i * 45} 36 36)`} />
    ))}
    <g transform="rotate(45 36 36)">
      <polygon points="36,17 40.6,36 31.4,36" fill="#FF453A" />
      <polygon points="36,55 40.6,36 31.4,36" fill="#c9ccd4" />
    </g>
    <circle cx="36" cy="36" r="2.2" fill="#8f97a5" />
  </svg>
);

const PhoneSvg: React.FC = () => (
  <svg {...svgProps}>
    <path
      d="M18 14 C 12 16 10 24 14 34 C 20 48 32 58 44 60 C 52 61.5 58 56 58 50 L58 44 C58 41 55 39 52 40 L45 42 C42 43 40 42 38 40 L32 34 C30 32 29 30 30 27 L32 20 C33 17 31 14 28 14 Z"
      fill="#ffffff"
    />
  </svg>
);

const VideosSvg: React.FC = () => (
  <svg {...svgProps}>
    <polygon points="30,21 53,36 30,51" fill="#ffffff" />
  </svg>
);

const GallerySvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="12" y="17" width="48" height="38" rx="6" fill="#ffffff" />
    <circle cx="25" cy="29" r="4.6" fill="#FFD60A" />
    <polygon points="16,51 31,35 41,45 47,39 56,51" fill="#35C46F" />
  </svg>
);

const GamesSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="13" y="26" width="46" height="19" rx="9.5" fill="#ffffff" />
    <circle cx="19" cy="46" r="7" fill="#ffffff" />
    <circle cx="53" cy="46" r="7" fill="#ffffff" />
    <g fill="#2B3FCB">
      <rect x="20.5" y="31.5" width="4" height="11" rx="1.6" />
      <rect x="17" y="35" width="11" height="4" rx="1.6" />
      <circle cx="46" cy="33" r="2.4" />
      <circle cx="52" cy="38" r="2.4" />
    </g>
  </svg>
);

const TrashSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="29" y="11" width="14" height="4" rx="2" fill="#ffffff" />
    <rect x="16" y="17" width="40" height="5.5" rx="2.75" fill="#ffffff" />
    <path d="M20 26 L52 26 L48.6 58 C48.4 60 46.8 61 45 61 L27 61 C25.2 61 23.6 60 23.4 58 Z" fill="#ffffff" />
    <g fill="#8f8f97">
      <rect x="29" y="32" width="2.4" height="21" rx="1.2" />
      <rect x="34.8" y="32" width="2.4" height="21" rx="1.2" />
      <rect x="40.6" y="32" width="2.4" height="21" rx="1.2" />
    </g>
  </svg>
);

const SystemInfoSvg: React.FC = () => (
  <svg {...svgProps}>
    <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round">
      {[28, 36, 44].map((x) => (
        <g key={x}>
          <line x1={x} y1="15" x2={x} y2="21" />
          <line x1={x} y1="51" x2={x} y2="57" />
        </g>
      ))}
      {[28, 36, 44].map((y) => (
        <g key={y}>
          <line x1="15" y1={y} x2="21" y2={y} />
          <line x1="51" y1={y} x2="57" y2={y} />
        </g>
      ))}
    </g>
    <rect x="22" y="22" width="28" height="28" rx="5" fill="#ffffff" />
    <rect x="29.5" y="29.5" width="13" height="13" rx="3" fill="#3A4BD0" />
  </svg>
);

const RecruiterSvg: React.FC = () => (
  <svg {...svgProps}>
    <path d="M28 27 v-4 a4.5 4.5 0 0 1 4.5-4.5 h7 a4.5 4.5 0 0 1 4.5 4.5 v4" fill="none" stroke="#ffffff" strokeWidth="3.4" />
    <rect x="15" y="26" width="42" height="26" rx="4.5" fill="#ffffff" />
    <rect x="33" y="35" width="6" height="5" rx="1.6" fill="#22315E" />
  </svg>
);

const ProjectsSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="29" y="16" width="15" height="15" rx="2.6" fill="#ffffff" opacity="0.92" />
    <rect x="16" y="38" width="15" height="15" rx="2.6" fill="#ffffff" opacity="0.8" />
    <rect x="41" y="38" width="15" height="15" rx="2.6" fill="#ffffff" opacity="0.65" />
  </svg>
);

const ResumeSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="20" y="13" width="32" height="46" rx="3.5" fill="#ffffff" />
    <path d="M44 13 L52 21 L44 21 Z" fill="#F0D9CF" />
    <rect x="25" y="26" width="13" height="3.2" rx="1.6" fill="#F04E23" />
    <g fill="#c9c9d1">
      <rect x="25" y="34" width="22" height="2.4" rx="1.2" />
      <rect x="25" y="40" width="22" height="2.4" rx="1.2" />
      <rect x="25" y="46" width="14" height="2.4" rx="1.2" />
    </g>
  </svg>
);

const ChatbotSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="14" y="23" width="44" height="28" rx="10" fill="#ffffff" />
    <polygon points="24,51 21,60 35,51" fill="#ffffff" />
    <g fill="#0FA3B1">
      <circle cx="27" cy="37" r="2.6" />
      <circle cx="36" cy="37" r="2.6" />
      <circle cx="45" cy="37" r="2.6" />
    </g>
    <polygon points="55,8 56.8,12.7 61.5,14.5 56.8,16.3 55,21 53.2,16.3 48.5,14.5 53.2,12.7" fill="#FFF3C4" />
  </svg>
);

const AboutSvg: React.FC = () => (
  <svg {...svgProps}>
    <circle cx="36" cy="27" r="9.5" fill="#ffffff" />
    <path d="M17 55 C 19 42 26 38 36 38 C 46 38 53 42 55 55 Z" fill="#ffffff" />
  </svg>
);

const SkillsSvg: React.FC = () => (
  <svg {...svgProps}>
    <g stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round">
      <line x1="36" y1="8" x2="36" y2="13.5" />
      <line x1="19" y1="14" x2="22.5" y2="18" />
      <line x1="53" y1="14" x2="49.5" y2="18" />
      <line x1="12" y1="28" x2="17" y2="29.5" />
      <line x1="60" y1="28" x2="55" y2="29.5" />
    </g>
    <circle cx="36" cy="31" r="12.5" fill="#FFE873" />
    <path d="M30 40 q-1.5 5 0 8" fill="none" stroke="#FFE873" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M42 40 q1.5 5 0 8" fill="none" stroke="#FFE873" strokeWidth="2.6" strokeLinecap="round" />
    <rect x="30.5" y="46" width="11" height="4" rx="2" fill="#ffffff" />
    <rect x="32" y="52" width="8" height="4" rx="2" fill="#ffffff" />
  </svg>
);

const ExperienceSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="20" y="13" width="32" height="46" rx="2.5" fill="#ffffff" />
    <g fill="#6E4218">
      {[20, 28, 36].map((y) =>
        [25, 33, 41].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" rx="1" />)
      )}
    </g>
    <rect x="32" y="48" width="8" height="11" rx="1" fill="#6E4218" />
  </svg>
);

const CertificationsSvg: React.FC = () => (
  <svg {...svgProps}>
    <polygon points="27,36 21,58 30,52 34,58" fill="#FF453A" />
    <polygon points="45,36 51,58 42,52 38,58" fill="#D92A20" />
    <circle cx="36" cy="27" r="13.5" fill="#FFF3D6" stroke="#E8A33D" strokeWidth="2.4" />
    <polygon
      points="36,18 38.4,23.4 44.2,23.8 39.8,27.6 41.2,33.2 36,30.2 30.8,33.2 32.2,27.6 27.8,23.8 33.6,23.4"
      fill="#E8A33D"
    />
  </svg>
);

const EducationSvg: React.FC = () => (
  <svg {...svgProps}>
    <polygon points="36,17 60,28 36,39 12,28" fill="#ffffff" />
    <path d="M25 33.5 v9.5 c0 4.5 22 4.5 22 0 v-9.5 l-11 4.8 Z" fill="#ffffff" />
    <line x1="52" y1="31" x2="52" y2="46" stroke="#FFD60A" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="52" cy="48" r="2.6" fill="#FFD60A" />
  </svg>
);

const ContactSvg: React.FC = () => (
  <svg {...svgProps}>
    <polygon points="10,35 62,14 46,58 36,42" fill="#ffffff" />
    <path d="M36 42 L62 14" stroke="#1E88E5" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const FinderSvg: React.FC = () => (
  <svg {...svgProps}>
    <rect x="9" y="13" width="54" height="46" rx="11" fill="#0B4FB8" opacity="0.4" />
    <rect x="9" y="13" width="27" height="46" rx="11" fill="#0B4FB8" opacity="0.28" />
    <g fill="#ffffff">
      <rect x="25.5" y="24" width="4.6" height="11" rx="2.3" />
      <rect x="41.9" y="24" width="4.6" height="11" rx="2.3" />
    </g>
    <path d="M26 44 q10 7 20 0" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const APP_ICON_ART: Record<string, IconArt> = {
  mail: { bg: 'linear-gradient(180deg, #4EB0FF 0%, #0A6CE0 100%)', Svg: MailSvg },
  notes: { bg: 'linear-gradient(180deg, #FFE873 0%, #F7C012 100%)', Svg: NotesSvg },
  calendar: { bg: 'linear-gradient(180deg, #ffffff 0%, #f1f1f4 100%)', Svg: CalendarSvg },
  photos: { bg: 'linear-gradient(180deg, #ffffff 0%, #eef0f3 100%)', Svg: PhotosSvg },
  camera: { bg: 'linear-gradient(180deg, #a6a6ad 0%, #63636B 100%)', Svg: CameraSvg },
  favorites: { bg: 'linear-gradient(180deg, #FF5F7E 0%, #DF2157 100%)', Svg: FavoritesSvg },
  music: { bg: 'linear-gradient(180deg, #ffffff 0%, #f3f1f6 100%)', Svg: MusicSvg },
  maps: { bg: 'linear-gradient(180deg, #EAF7EA 0%, #D6EED8 100%)', Svg: MapsSvg },
  settings: { bg: 'linear-gradient(180deg, #98989F 0%, #5B5B62 100%)', Svg: SettingsSvg },
  safari: { bg: 'linear-gradient(180deg, #FBFDFF 0%, #E9F1F8 100%)', Svg: SafariSvg },
  phone: { bg: 'linear-gradient(180deg, #5BF675 0%, #12A72C 100%)', Svg: PhoneSvg },
  videos: { bg: 'linear-gradient(180deg, #9166F9 0%, #5A2BD8 100%)', Svg: VideosSvg },
  gallery: { bg: 'linear-gradient(180deg, #36D5DD 0%, #1898B8 100%)', Svg: GallerySvg },
  games: { bg: 'linear-gradient(180deg, #5B7BFF 0%, #2B3FCB 100%)', Svg: GamesSvg },
  trash: { bg: 'linear-gradient(180deg, #BEBEC5 0%, #7C7C84 100%)', Svg: TrashSvg },
  systeminfo: { bg: 'linear-gradient(180deg, #7382F9 0%, #3A4BD0 100%)', Svg: SystemInfoSvg },
  recruiter: { bg: 'linear-gradient(180deg, #2E3F70 0%, #141C3A 100%)', Svg: RecruiterSvg },
  projects: { bg: 'linear-gradient(180deg, #8A64F8 0%, #4B2BC7 100%)', Svg: ProjectsSvg },
  resume: { bg: 'linear-gradient(180deg, #FF8A5C 0%, #EA4520 100%)', Svg: ResumeSvg },
  chatbot: { bg: 'linear-gradient(180deg, #2CD9C6 0%, #0FA3B1 100%)', Svg: ChatbotSvg },
  about: { bg: 'linear-gradient(180deg, #5AC8FA 0%, #0A84FF 100%)', Svg: AboutSvg },
  skills: { bg: 'linear-gradient(180deg, #C86DD7 0%, #7B2FD0 100%)', Svg: SkillsSvg },
  experience: { bg: 'linear-gradient(180deg, #B07A45 0%, #6E4218 100%)', Svg: ExperienceSvg },
  certifications: { bg: 'linear-gradient(180deg, #F7B733 0%, #D67B00 100%)', Svg: CertificationsSvg },
  education: { bg: 'linear-gradient(180deg, #6E6CF0 0%, #362BB8 100%)', Svg: EducationSvg },
  contact: { bg: 'linear-gradient(180deg, #56CCF7 0%, #1E6FE0 100%)', Svg: ContactSvg },
  finder: { bg: 'linear-gradient(180deg, #6FBBFF 0%, #1F6FE0 100%)', Svg: FinderSvg }
};
