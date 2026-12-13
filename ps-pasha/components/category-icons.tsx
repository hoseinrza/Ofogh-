import { Crown, Disc3, Gamepad2, Headphones, Joystick } from 'lucide-react';
import type { CategorySlug } from '@/lib/products';

export const categoryIcons = {
  consoles: Gamepad2,
  controllers: Joystick,
  audio: Headphones,
  games: Disc3,
  services: Crown,
} as const satisfies Record<CategorySlug, unknown>;
