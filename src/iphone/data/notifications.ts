import { AppId } from '../types';

export interface OSNotification {
  id: string;
  appId: AppId;
  appName: string;
  iconName: string;
  gradient: string;
  title: string;
  body: string;
  time: string;
  deepLink?: string;
  unread?: boolean;
}

export const SEED_NOTIFICATIONS: OSNotification[] = [
  {
    id: 'notif-1',
    appId: 'recruiter',
    appName: 'Recruiter',
    iconName: 'Briefcase',
    gradient: 'from-blue-500 via-indigo-600 to-violet-700',
    title: 'Recruiters are active',
    body: '2 new companies viewed your profile this week.',
    time: '2m ago',
    unread: true
  },
  {
    id: 'notif-2',
    appId: 'chatbot',
    appName: 'Chatbot',
    iconName: 'MessageSquareText',
    gradient: 'from-violet-500 via-purple-600 to-indigo-700',
    title: 'Chatbot is ready',
    body: 'Ask me about any project, skill, or your CV.',
    time: '14m ago',
    unread: true
  },
  {
    id: 'notif-3',
    appId: 'mail',
    appName: 'Mail',
    iconName: 'Mail',
    gradient: 'from-blue-500 via-sky-500 to-indigo-600',
    title: 'New email',
    body: 'A company liked your portfolio and wants to connect.',
    time: '1h ago',
    unread: false
  },
  {
    id: 'notif-4',
    appId: 'calendar',
    appName: 'Calendar',
    iconName: 'Calendar',
    gradient: 'from-rose-500 via-pink-600 to-red-600',
    title: 'Meeting reminder',
    body: 'Team review call at 3:30 PM today.',
    time: '2h ago',
    unread: false
  },
  {
    id: 'notif-5',
    appId: 'projects',
    appName: 'Projects',
    iconName: 'Boxes',
    gradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    title: 'Project update',
    body: 'A new demo video is ready to watch in Projects.',
    time: 'Yesterday',
    unread: false
  }
];
