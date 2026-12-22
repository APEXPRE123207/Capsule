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
 * @file useActionButtons.ts
       
 */

import { useCallback } from 'react';

export function useActionButtons(): {
  handleHide: () => void;
  handleQuit: () => void;
} {
  const handleHide = useCallback(() => {
    window.api?.hideWindow();
  }, []);

  const handleQuit = useCallback(() => {
    window.api.quitApp();
  }, []);

  return { handleHide, handleQuit };
}
