import type { Theme } from '@/lib/theme';

/** Colour roles. Scenes only ever name a role, so one scene serves both themes. */
export type Role = 'primary' | 'second' | 'third';

/**
 * How a scene is lit. Dark is black glass under red and orange studio lights.
 * Light is pale ceramic in daylight, drawn on with green ink.
 */
export type Look = Record<Role, number> & {
  /** 0 adds light to a dark ground; 1 lays ink on a pale one. */
  paper: 0 | 1;
  ground: number;
  /** Unlit colour of solid parts, and of those in the third role: stores, tools and inputs. */
  body: number;
  base: number;
  /** Colour a part takes when it is working. */
  glow: number;
  /** The brightest point of a packet. */
  hot: number;
  /** The three softboxes and their strength. */
  key: [color: number, power: number];
  left: [color: number, power: number];
  right: [color: number, power: number];
  /** Strength of halos, links and particles. */
  ink: number;
};

export const looks: Record<Theme, Look> = {
  dark: {
    paper: 0,
    ground: 0x000000,
    body: 0x050303,
    base: 0x060403,
    primary: 0xff3420,
    second: 0xff6a24,
    third: 0xff9a45,
    glow: 0xff4a1c,
    hot: 0xfff0dd,
    key: [0xffe4cf, 1.7],
    left: [0xff2012, 2.1],
    right: [0xff7420, 2.2],
    ink: 1,
  },
  light: {
    paper: 1,
    ground: 0xfaf6ec,
    body: 0xa9cbb0,
    base: 0xe0d4b4,
    primary: 0x17643f,
    second: 0x2f8259,
    third: 0x7d9a72,
    glow: 0x0f5c37,
    hot: 0x0b3d25,
    key: [0xffffff, 0.75],
    left: [0xffffff, 0.35],
    right: [0xfff3d6, 0.3],
    ink: 0.85,
  },
};
