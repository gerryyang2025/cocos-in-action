export enum GameState {
  INIT = 0,
  PLAYING = 1,
  RESULT = 2,
}

export enum BlockType {
  NONE = 0,
  STONE = 1,
}

export interface JumpEndPayload {
  moveIndex: number;
  step: number;
}

export const GAME_TITLE = 'NEON ROOFTOP';
export const BEST_SCORE_KEY = 'demo_2d_best_score';

export const BLOCK_SIZE = 72;
export const BLOCK_HEIGHT = 68;
export const PLAYER_SIZE = 54;
export const ROAD_LENGTH = 30;

export const PLAYER_BASE_Y = 62;
export const SHORT_JUMP_DURATION = 0.24;
export const LONG_JUMP_DURATION = 0.34;
export const BASE_JUMP_HEIGHT = 100;
export const INPUT_ENABLE_DELAY = 0.05;

export const WORLD_LEFT_RATIO = 0.34;
export const WORLD_GROUND_RATIO = 0.22;
export const CAMERA_FOLLOW_RATIO = 0.34;
export const CAMERA_LERP_SPEED = 8;
