import { Crown, Disc3, Gamepad2, Headphones, Joystick, Tag } from 'lucide-react';

export const iconsByKey = {
  gamepad: Gamepad2,
  disc: Disc3,
  joystick: Joystick,
  headphones: Headphones,
  crown: Crown,
  tag: Tag,
} as const;

export type IconKey = keyof typeof iconsByKey;

export function categoryIcon(key?: string | null) {
  return iconsByKey[(key ?? 'tag') as IconKey] ?? Tag;
}

export const categoryIcons = iconsByKey;
