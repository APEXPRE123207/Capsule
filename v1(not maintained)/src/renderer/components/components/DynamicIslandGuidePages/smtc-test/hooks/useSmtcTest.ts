/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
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
 * @file useSmtcTest.ts
       
 */

import { useState, useEffect } from 'react';
import type { UseSmtcTestReturn } from '../types';
import { runtime } from '../utils/smtcStore';
import { ensureInitialized, dispose } from '../utils/smtcActions';

export function useSmtcTest(): UseSmtcTestReturn {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const listener = (): void => forceUpdate((n) => n + 1);
    runtime.listeners.add(listener);
    ensureInitialized();
    return () => {
      runtime.listeners.delete(listener);

      if (runtime.listeners.size === 0) {
        dispose();
      }
    };
  }, []);

  return { status: runtime.status, meta: runtime.meta };
}
