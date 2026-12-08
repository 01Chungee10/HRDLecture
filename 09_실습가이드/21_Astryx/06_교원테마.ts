// Kyowon workshop theme. Website references: Noto Sans KR and orange/black.
// The official neutral theme supplies component behavior and the remaining scales.
import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

export const kyowonTheme = defineTheme({
  name: 'kyowon-hrd',
  extends: neutralTheme,
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'Noto Sans KR', fallbacks: '"Malgun Gothic", "Segoe UI", sans-serif'},
    heading: {family: 'Noto Sans KR', fallbacks: '"Malgun Gothic", "Segoe UI", sans-serif'},
    code: {family: 'Consolas', fallbacks: '"Cascadia Code", ui-monospace, monospace'},
  },
  radius: {base: 4, multiplier: 1},
  tokens: {
    '--color-background-body': '#ffffff',
    '--color-background-surface': '#ffffff',
    '--color-background-card': '#ffffff',
    '--color-background-popover': '#ffffff',
    '--color-background-muted': '#f7f7f5',
    '--color-text-primary': '#24211f',
    '--color-text-secondary': '#625c56',
    '--color-text-tertiary': '#625c56',
    '--color-text-accent': '#934000',
    '--color-accent': '#ff7200',
    '--color-accent-muted': '#fff3e8',
    '--color-on-accent': '#1a1818',
    '--color-border': '#dedbd6',
    '--color-border-emphasized': '#8f857c',
    '--color-focus': '#934000',
  },
  components: {
    button: {
      base: {
        borderRadius: 'var(--radius-element)',
        fontWeight: 'var(--font-weight-semibold)',
        minHeight: '2.75rem',
      },
      'variant:primary': {
        backgroundColor: 'var(--color-accent)',
        color: 'var(--color-on-accent)',
      },
      'variant:secondary': {
        backgroundColor: 'var(--color-background-surface)',
        color: 'var(--color-text-primary)',
        boxShadow: 'inset 0 0 0 .0625rem var(--color-border-emphasized)',
      },
      'variant:ghost': {
        color: 'var(--color-text-primary)',
      },
    },
  },
});
