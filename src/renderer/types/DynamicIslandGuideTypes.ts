/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 * https://github.com/JNTMTMTM/eIsland
 *
 * Copyright (C) 2026 JNTMTMTM
 * Copyright (C) 2026 pyisland.com
 *
 * Original author: JNTMTMTM[](https://github.com/JNTMTMTM)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file DynamicIslandGuideTypes.ts
 * @description 灵动岛引导流程类型定义
 * @author 鸡哥
 */

/** Setup guide steps */
export type GuideStep = 'whitelist' | 'smtc' | 'theme' | 'shape' | 'lyricMode' | 'welcome';

/** Step index map */
export const GUIDE_STEP_INDEX: Record<GuideStep, number> = {
  whitelist: 0,
  smtc: 1,
  theme: 2,
  shape: 3,
  lyricMode: 4,
  welcome: 5,
};

/** 引导步骤总数（从索引映射自动推导，避免遗漏） */
export const GUIDE_STEP_TOTAL = Object.keys(GUIDE_STEP_INDEX).length;
