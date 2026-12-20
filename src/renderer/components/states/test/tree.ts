

import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { expect } from 'vitest';

export interface TreeProps extends Record<string, unknown> { className?: string; title?: string; src?: string; children?: ReactNode; }
export type TreeElement = ReactElement<TreeProps>;

export function elements(tree: ReactNode): TreeElement[] {
  if (!isValidElement<TreeProps>(tree)) return [];
  return [tree, ...Children.toArray(tree.props.children).flatMap(elements)];
}

export function text(tree: ReactNode): string {
  if (typeof tree === 'string' || typeof tree === 'number') return String(tree);
  if (!isValidElement<TreeProps>(tree)) return Children.toArray(tree).map(text).join('');
  return Children.toArray(tree.props.children).map(text).join('');
}

export function find(tree: ReactNode, predicate: (node: TreeElement) => boolean): TreeElement {
  const found = elements(tree).find(predicate);
  expect(found, 'expected component element').toBeDefined();
  return found!;
}

export function byClass(tree: ReactNode, value: string): TreeElement {
  return find(tree, (node) => String(node.props.className ?? '').split(' ').includes(value));
}

export function invoke(node: TreeElement, event: string, ...args: unknown[]): unknown {
  const callback = node.props[event];
  expect(callback).toBeTypeOf('function');
  return (callback as (...values: unknown[]) => unknown)(...args);
}

export function translate(key: string): string { return key; }
