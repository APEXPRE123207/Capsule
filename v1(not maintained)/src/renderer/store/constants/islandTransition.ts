

import { ISLAND_HEIGHT, ISLAND_WIDTH } from '../../../shared/islandDimensions';

export const ISLAND_STATE_AREA: Record<string, number> = {
  idle: ISLAND_WIDTH * ISLAND_HEIGHT,
  minimal: ISLAND_WIDTH * ISLAND_HEIGHT,
  lyrics: 860 * 42,
  lyricsTranslation: 860 * 60,
  hover: 580 * 60,
  notification: 500 * 88,
  expanded: 860 * 150,
  maxExpand: 860 * 400,
  guide: 860 * 400,
  login: 860 * 400,
  register: 860 * 400,
  resetPassword: 860 * 400,
  setPassword: 860 * 400,
  bindOAuth: 860 * 400,
  bindEmail: 860 * 400,
  payment: 860 * 400,
  announcement: 860 * 400,
  questionnaire: 860 * 400,
  agentVoiceInput: 500 * 42,
  agent: 500 * 88,
  stt: 500 * 88,
  cli: 500 * 88,
  musicProvidersLogin: 860 * 400,
  fileTransfer: 860 * 150,
};

const MORPH_DURATION_BY_SPEED: Record<string, number> = {
  slow: 1100,
  medium: 700,
  fast: 360,
};

const BASIC_DURATION_BY_SPEED: Record<string, number> = {
  slow: 660,
  medium: 420,
  fast: 220,
};

export function getIslandMorphDuration(animationSpeed: string, springAnimation = true): number {
  const durations = springAnimation ? MORPH_DURATION_BY_SPEED : BASIC_DURATION_BY_SPEED;
  return durations[animationSpeed] ?? durations.medium;
}
