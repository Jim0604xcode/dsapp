import React, { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ViewStyle } from 'react-native';

export const GRADIENT_THEMES = {
  DEFAULT: {
    colors: ['#C1EDFB', '#ADC4F0', '#FFD4CC', '#FF2E1E'] as [
      string,
      string,
      ...string[],
    ],
    locations: [0, 0.19, 0.5, 1] as [number, number, ...number[]],
  },
  SOFT_PINK_BLUE: {
    colors: ['#FFEDED', '#ECF4FF'] as [string, string],
    locations: [0, 1] as [number, number],
  },
  HIGHLIGHT: {
    colors: ['#FFD9D9', '#FFE0F8'] as [string, string],
    locations: [0, 1] as [number, number],
  },
  BLUE: {
    colors: ['#C9F0FF', '#9BE3FF', '#70D6FF', '#38B6FF'] as [
      string,
      string,
      ...string[],
    ],
    locations: [0, 0.33, 0.66, 1] as [number, number, ...number[]],
  },
  PURPLE: {
    colors: ['#E9D5FF', '#D8B5FF', '#C084FC', '#9333EA'] as [
      string,
      string,
      ...string[],
    ],
    locations: [0, 0.33, 0.66, 1] as [number, number, ...number[]],
  },
  SUNSET: {
    colors: ['#FEF9C3', '#FED7AA', '#FDA4AF', '#F87171'] as [
      string,
      string,
      ...string[],
    ],
    locations: [0, 0.33, 0.66, 1] as [number, number, ...number[]],
  },
};

export interface BackgroundLinearProps {
  children: ReactNode;

  colors?: [string, string, ...string[]];

  locations?: [number, number, ...number[]];

  start?: { x: number; y: number };

  end?: { x: number; y: number };

  style?: ViewStyle;

  theme?: keyof typeof GRADIENT_THEMES;
}

export const BackgroundLinear: React.FC<BackgroundLinearProps> = ({
  children,
  colors,
  locations,
  start = { x: 0, y: 0 },
  end = { x: 0, y: 1 },
  style = { flex: 1 },
  theme = 'DEFAULT',
}) => {
  const finalColors = colors || GRADIENT_THEMES[theme].colors;
  const finalLocations = locations || GRADIENT_THEMES[theme].locations;

  return (
    <LinearGradient
      colors={finalColors}
      locations={finalLocations}
      start={start}
      end={end}
      style={style}>
      {children}
    </LinearGradient>
  );
};
