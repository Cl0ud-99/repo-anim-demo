// New cards and themes register here (one file per theme). Card ids must not clash across files.
import { CARDS_UI, THEME_UI } from './ui.js';
import { CARDS_MOTION, THEME_MOTION } from './motion.js';
import { CARDS_DESIGN, THEME_DESIGN } from './design.js';

export const NEW_CARDS = { ...CARDS_UI, ...CARDS_MOTION, ...CARDS_DESIGN };
export const NEW_THEMES = { ui: THEME_UI, motion: THEME_MOTION, design: THEME_DESIGN };
