﻿import { AppId } from '../types';

export type WidgetSize = 'small' | 'medium' | 'large';

export interface WidgetDefinition {
  id: string;
  type: 'clock' | 'weather' | 'calendar' | 'battery' | 'now_building' | 'recent_projects' | 'recruiter_glance';
  title: string;
  /** The short caption iOS prints under a home-screen widget. */
  homeLabel: string;
  category: 'Productivity' | 'Portfolio' | 'System' | 'Weather & Time';
  description: string;
  supportedSizes: WidgetSize[];
  defaultSize: WidgetSize;
  appId?: AppId;
}

export interface PlacedWidget {
  instanceId: string;
  widgetId: string;
  type: WidgetDefinition['type'];
  size: WidgetSize;
  page: number; // 0, 1, 2
}

export const WIDGETS_REGISTRY: WidgetDefinition[] = [
  {
    id: 'widget-clock',
    type: 'clock',
    title: 'Clock & Date',
    homeLabel: 'Clock',
    category: 'Weather & Time',
    description: 'Real-time digital clock with current date and world timezone.',
    supportedSizes: ['small', 'medium'],
    defaultSize: 'small'
  },
  {
    id: 'widget-weather',
    type: 'weather',
    title: 'Weather',
    homeLabel: 'Weather',
    category: 'Weather & Time',
    description: 'Current temperature, atmospheric conditions, and local forecast for Bhubaneswar.',
    supportedSizes: ['small', 'medium'],
    defaultSize: 'small'
  },
  {
    id: 'widget-calendar',
    type: 'calendar',
    title: 'Calendar & Up Next',
    homeLabel: 'Calendar',
    category: 'Productivity',
    description: 'Next interview, project review, or academic milestone from your schedule.',
    supportedSizes: ['small', 'medium'],
    defaultSize: 'medium',
    appId: 'calendar'
  },
  {
    id: 'widget-battery',
    type: 'battery',
    title: 'Top Skills',
    homeLabel: 'Skills',
    category: 'System',
    description: 'Power levels for iPhone 15, AirPods Pro, and CUTM Cloud Lab Cluster.',
    supportedSizes: ['small', 'medium'],
    defaultSize: 'small',
    appId: 'systeminfo'
  },
  {
    id: 'widget-now-building',
    type: 'now_building',
    title: 'Now Building',
    homeLabel: 'Building',
    category: 'Portfolio',
    description: 'Active technical sprint: local RAG document Q&A & FastMCP agent tool server.',
    supportedSizes: ['medium', 'large'],
    defaultSize: 'medium',
    appId: 'projects'
  },
  {
    id: 'widget-recent-projects',
    type: 'recent_projects',
    title: 'Recent Projects',
    homeLabel: 'Projects',
    category: 'Portfolio',
    description: 'Interactive launcher for DocuLens, the handwriting agent, and the FastMCP server.',
    supportedSizes: ['medium', 'large'],
    defaultSize: 'medium',
    appId: 'projects'
  },
  {
    id: 'widget-recruiter-glance',
    type: 'recruiter_glance',
    title: 'Recruiter Brief',
    homeLabel: 'Recruiter',
    category: 'Portfolio',
    description: 'Executive snapshot of candidate credentials, CGPA 9.01, and 2027 availability.',
    supportedSizes: ['medium', 'large'],
    defaultSize: 'medium',
    appId: 'recruiter'
  }
];

// The first screen opens the way the reference iPhone does: one wide weather
// widget across the top (place, big temperature, H/L and the next hours), then
// the icon grid and the dock. The portfolio widgets live on later pages.
export const DEFAULT_PLACED_WIDGETS: PlacedWidget[] = [
  {
    instanceId: 'widget-weather-1',
    widgetId: 'widget-weather',
    type: 'weather',
    size: 'medium',
    page: 0
  },
  /*
    Page two fills every cell: one full-width widget, then two small ones side
    by side. Leaving a single small widget alone left a two-column hole, which
    is what made the page look misaligned against the icon grid below it.
  */
  {
    instanceId: 'widget-recruiter-1',
    widgetId: 'widget-recruiter-glance',
    type: 'recruiter_glance',
    size: 'medium',
    page: 1
  },
  {
    instanceId: 'widget-calendar-1',
    widgetId: 'widget-calendar',
    type: 'calendar',
    size: 'small',
    page: 1
  },
  {
    instanceId: 'widget-battery-1',
    widgetId: 'widget-battery',
    type: 'battery',
    size: 'small',
    page: 1
  },
  {
    instanceId: 'widget-recent-projects-1',
    widgetId: 'widget-recent-projects',
    type: 'recent_projects',
    size: 'medium',
    page: 2
  }
];

