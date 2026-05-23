import { ImageSourcePropType } from 'react-native';

const portraits: Record<string, ImageSourcePropType> = {
  'aileen_butler.png': require('../../assets/portraits/aileen_butler.png'),
  'edward_butler.png': require('../../assets/portraits/edward_butler.png'),
  'frank_cowperwood.png': require('../../assets/portraits/frank_cowperwood.png'),
  'george_stener.png': require('../../assets/portraits/george_stener.png'),
  'henry_mollenhauer.png': require('../../assets/portraits/henry_mollenhauer.png'),
  'lillian_cowperwood.png': require('../../assets/portraits/lillian_cowperwood.png'),
  'mark_simpson.png': require('../../assets/portraits/mark_simpson.png'),
};

const scenes: Record<string, ImageSourcePropType> = {
  'exchange_floor.png': require('../../assets/scenes/exchange_floor.png'),
  'butler_study.png': require('../../assets/scenes/butler_study.png'),
  'cowperwood_mansion.png': require('../../assets/scenes/cowperwood_mansion.png'),
  'eastern_penitentiary.png': require('../../assets/scenes/eastern_penitentiary.png'),
  'tenth_street_house.png': require('../../assets/scenes/tenth_street_house.png'),
  'bank_interior.png': require('../../assets/scenes/bank_interior.png'),
};

export function getPortrait(filename: string): ImageSourcePropType | null {
  return portraits[filename] ?? null;
}

export function getScene(filename: string): ImageSourcePropType | null {
  return scenes[filename] ?? null;
}

export const AVAILABLE_PORTRAITS = Object.keys(portraits);
export const AVAILABLE_SCENES = Object.keys(scenes);
