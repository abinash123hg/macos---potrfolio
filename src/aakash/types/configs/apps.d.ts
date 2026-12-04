export interface AppsData {
  id: string;
  title: string;
  desktop: boolean;
  img: string;
  show?: boolean;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  aspectRatio?: number;
  x?: number;
  y?: number;
  content?: JSX.Element;
  link?: string;
  hideFromDock?: boolean;
  /** Sits after the dock divider, like Downloads and Trash in macOS. */
  dockTail?: boolean;
  /** Launch this app id instead of the item's own (e.g. Downloads → Finder). */
  launchAs?: string;
  titlebar?: "default" | "transparent" | "hidden";
  hideOnMobile?: boolean;
  mobileTitle?: string;
  mobileImg?: string;
  dockOnMobile?: boolean;
}
