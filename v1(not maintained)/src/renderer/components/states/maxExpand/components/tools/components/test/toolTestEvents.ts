

import { value } from '../../../../test/componentHarness';
import type { ReactNode } from 'react';

export function fire(tree: ReactNode, selector: string, name: string, index = 0, ...args: unknown[]): unknown {
  const handler = value(tree, selector, name, index) as (...input: unknown[]) => unknown;
  return handler(...args);
}

export function fireAsync(tree: ReactNode, selector: string, name: string, index = 0, ...args: unknown[]): Promise<unknown> {
  return Promise.resolve(fire(tree, selector, name, index, ...args));
}
