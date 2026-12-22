

import { cloneElement, isValidElement } from 'react';
import { ToolboxIndex } from '../ToolboxIndex';
import { ToolboxPanel } from '../ToolboxPanel';
import { ToolboxSidebar } from '../ToolboxSidebar';
import type { ReactNode } from 'react';
import type { ToolboxNavigationProps, ToolboxPanelProps } from '../../types';

export function expandToolboxTree(tree: ReactNode): ReactNode {
  if (Array.isArray(tree)) return tree.map(expandToolboxTree);
  if (!isValidElement<{ children?: ReactNode }>(tree)) return tree;
  if (tree.type === ToolboxSidebar) return expandToolboxTree(ToolboxSidebar(tree.props as ToolboxNavigationProps));
  if (tree.type === ToolboxPanel) return expandToolboxTree(ToolboxPanel(tree.props as ToolboxPanelProps));
  if (tree.type === ToolboxIndex) return expandToolboxTree(ToolboxIndex(tree.props as ToolboxNavigationProps));
  if (!('children' in tree.props)) return tree;
  return cloneElement(tree, undefined, expandToolboxTree(tree.props.children));
}
