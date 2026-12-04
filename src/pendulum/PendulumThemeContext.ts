import { createContext } from "react";

export type PendulumTheme = {
  isDay: boolean;
  toggleTheme: () => void;
};

export const PendulumThemeContext = createContext<PendulumTheme | null>(null);
