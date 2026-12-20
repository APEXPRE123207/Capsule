


import { fileURLToPath } from 'node:url';


export const presets = [
  fileURLToPath(import.meta.resolve('stylelint-config-standard')),
  fileURLToPath(import.meta.resolve('stylelint-config-recommended-scss')),
];

export const plugins = [
  fileURLToPath(import.meta.resolve('@stylistic/stylelint-plugin')),
  fileURLToPath(import.meta.resolve('stylelint-order')),
];
export { default as standardScss } from 'stylelint-config-standard-scss';
