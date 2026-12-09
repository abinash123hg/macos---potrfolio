import { AppDefinition } from '../types';

// Icon colours follow the iOS convention: a flat, saturated base hue with a
// single lighter tint at the top of the squircle (no multi-hue "rainbow"
// gradients, which read as Android/Material).
export const APPS_REGISTRY: AppDefinition[] = [
  // Primary Recruiter & Professional apps (top rows)
  {
    id: 'recruiter',
    name: 'Recruiter',
    subtitle: 'Candidate Brief',
    iconName: 'Briefcase',
    gradient: 'from-sky-400 to-blue-600',
    category: 'professional',
    // Badges are numbers on iOS. A red pill reading "Hire" is a dead giveaway.
    badge: 1,
    dock: true
  },
  {
    id: 'projects',
    name: 'Projects',
    subtitle: 'RAG & AI Agents',
    iconName: 'Boxes',
    gradient: 'from-emerald-400 to-green-600',
    category: 'professional',
    badge: 4,
    dock: true
  },
  {
    id: 'resume',
    name: 'Resume',
    subtitle: 'CV & Experience',
    iconName: 'FileText',
    gradient: 'from-orange-400 to-rose-500',
    category: 'professional',
    dock: true
  },
  {
    id: 'chatbot',
    name: 'Chatbot',
    subtitle: 'AI Twin Assistant',
    iconName: 'MessageSquareText',
    gradient: 'from-violet-400 to-purple-600',
    category: 'professional',
    badge: 2,
    dock: true
  },
  {
    id: 'about',
    name: 'About',
    subtitle: 'Bio & Overview',
    iconName: 'User',
    gradient: 'from-sky-300 to-blue-500',
    category: 'professional'
  },
  {
    id: 'skills',
    name: 'Skills',
    subtitle: 'Tech & Frameworks',
    iconName: 'Cpu',
    gradient: 'from-fuchsia-400 to-purple-600',
    category: 'professional'
  },
  {
    id: 'experience',
    name: 'Experience',
    subtitle: 'Career Timeline',
    iconName: 'Building2',
    gradient: 'from-teal-400 to-emerald-600',
    category: 'professional'
  },
  {
    id: 'certifications',
    name: 'Certs',
    subtitle: '8 Credentials',
    iconName: 'Award',
    gradient: 'from-amber-300 to-orange-500',
    category: 'professional',
    badge: 8
  },
  {
    id: 'education',
    name: 'Education',
    subtitle: 'CUTM B.Tech',
    iconName: 'GraduationCap',
    gradient: 'from-cyan-400 to-blue-500',
    category: 'professional'
  },
  {
    id: 'contact',
    name: 'Contact',
    subtitle: 'Get in Touch',
    iconName: 'Phone',
    gradient: 'from-green-400 to-emerald-600',
    category: 'professional'
  },
  {
    id: 'safari',
    name: 'Safari',
    subtitle: 'Web Browser',
    iconName: 'Compass',
    gradient: 'from-sky-300 to-blue-600',
    category: 'system'
  },
  {
    id: 'mail',
    name: 'Mail',
    subtitle: 'Inbox & Direct',
    iconName: 'Mail',
    gradient: 'from-sky-400 to-blue-600',
    category: 'system',
    badge: 1
  },
  {
    id: 'notes',
    name: 'Notes',
    subtitle: 'AI Research Log',
    iconName: 'StickyNote',
    gradient: 'from-amber-200 to-yellow-400',
    category: 'system'
  },
  {
    id: 'calendar',
    name: 'Calendar',
    subtitle: 'Milestones',
    iconName: 'Calendar',
    gradient: 'from-rose-400 to-red-600',
    category: 'system'
  },
  {
    id: 'finder',
    name: 'Files',
    subtitle: 'File Browser',
    iconName: 'Folder',
    gradient: 'from-sky-300 to-blue-500',
    category: 'system'
  },
  {
    id: 'photos',
    name: 'Photos',
    subtitle: 'Architecture & Visuals',
    iconName: 'Image',
    gradient: 'from-pink-400 to-rose-500',
    category: 'media'
  },
  {
    id: 'gallery',
    name: 'Gallery',
    subtitle: 'Media Portfolio',
    iconName: 'Images',
    gradient: 'from-violet-400 to-fuchsia-600',
    category: 'media'
  },
  {
    id: 'music',
    name: 'Music',
    subtitle: 'Lo-Fi AI Tunes',
    iconName: 'Music',
    gradient: 'from-rose-400 to-pink-600',
    category: 'media'
  },
  {
    id: 'videos',
    name: 'Videos',
    subtitle: 'Tech Demos',
    iconName: 'Video',
    gradient: 'from-red-400 to-rose-600',
    category: 'media'
  },
  {
    id: 'camera',
    name: 'Camera',
    subtitle: 'Vision Scanner',
    iconName: 'Camera',
    gradient: 'from-zinc-600 to-zinc-800',
    category: 'system'
  },
  {
    id: 'games',
    name: 'Games',
    subtitle: 'Neural Run',
    iconName: 'Gamepad2',
    gradient: 'from-purple-400 to-pink-600',
    category: 'media'
  },
  {
    id: 'favorites',
    name: 'Favorites',
    subtitle: 'Favorite Shows',
    iconName: 'Heart',
    gradient: 'from-red-400 to-pink-600',
    category: 'media'
  },
  {
    id: 'systeminfo',
    name: 'System',
    subtitle: 'About iPhone 15',
    iconName: 'Info',
    gradient: 'from-zinc-500 to-slate-700',
    category: 'system'
  },
  {
    id: 'settings',
    name: 'Settings',
    subtitle: 'Preferences',
    iconName: 'Settings',
    gradient: 'from-zinc-400 to-zinc-600',
    category: 'system'
  },
  {
    id: 'trash',
    name: 'Trash',
    subtitle: 'Recently Deleted',
    iconName: 'Trash2',
    gradient: 'from-zinc-500 to-zinc-700',
    category: 'system'
  }
];
