import type { MusicData } from "@aakash/types";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover: string;
  audio: string;
}

/**
 * The two tracks that ship with this portfolio (from the abinash--portfolio
 * repo). Everything that needs "the current song" — the menu bar, the Dynamic
 * Island, Control Center — reads the default track, which is `tracks[0]`.
 */
const tracks: MusicTrack[] = [
  {
    id: "rhythm-funk",
    title: "Rhythm Funk",
    artist: "AlexGuz",
    album: "Portfolio OST",
    duration: "1:44",
    cover: "/assets/music/cover-rhythm.svg",
    audio: "/assets/music/alexguz-rhythm-funk-511536.mp3"
  },
  {
    id: "tokyo-funk",
    title: "Tokyo Funk",
    artist: "Fassounds",
    album: "Portfolio OST",
    duration: "1:38",
    cover: "/assets/music/cover-tokyo.svg",
    audio: "/assets/music/fassounds-tokyo-funk-commercial-promo-funk-423844.mp3"
  }
];

const music = {
  title: tracks[0].title,
  artist: tracks[0].artist,
  cover: tracks[0].cover,
  audio: tracks[0].audio,
  tracks
} as MusicData & { tracks: MusicTrack[] };

export default music;
