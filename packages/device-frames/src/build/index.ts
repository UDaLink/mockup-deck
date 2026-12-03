import { buildBrowser } from './browser';
import { buildDesktop } from './desktop';
import { buildLaptop } from './laptop';
import { buildShell } from './shell';
import type { BuiltFrame, FrameSpec } from '../specs/types';

export function buildFrameFromSpec(spec: FrameSpec): BuiltFrame {
  switch (spec.kind) {
    case 'shell':
      return buildShell(spec);
    case 'laptop':
      return buildLaptop(spec);
    case 'desktop':
      return buildDesktop(spec);
    case 'browser':
      return buildBrowser(spec);
    default: {
      const exhaustive: never = spec;
      throw new Error(`Unknown frame kind: ${String(exhaustive)}`);
    }
  }
}
