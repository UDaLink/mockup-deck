import { BROWSER_SPECS } from './browsers';
import { DEVICE_SPECS } from './devices';
import type { FrameSpec } from './types';

export const ALL_SPECS: readonly FrameSpec[] = [...DEVICE_SPECS, ...BROWSER_SPECS];

export { BROWSER_SPECS, DEVICE_SPECS };
export type { FrameSpec } from './types';
