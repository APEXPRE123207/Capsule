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
 * @file trayUserSummary.ts
       
 */

import { getRoleFromToken, readLocalProfile, readLocalToken } from '../../../../utils/userAccount';
import type { TrayUserSummary } from '../types';

export function formatTrayDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function readTrayUserSummary(): TrayUserSummary {
  const token = readLocalToken();
  const profile = readLocalProfile();
  if (!token || !profile) {
    return { loggedIn: false, name: '', avatar: null, email: '', isPro: false, proExpireDate: null };
  }
  const profileRole = (profile as { role?: unknown }).role;
  const normalizedProfileRole = typeof profileRole === 'string'
    ? profileRole.trim().toLowerCase().replace(/^role_/, '')
    : null;
  return {
    loggedIn: true,
    name: profile.username,
    avatar: profile.avatar || null,
    email: profile.email,
    isPro: normalizedProfileRole === 'pro' || getRoleFromToken(token) === 'pro',
    proExpireDate: formatTrayDate(profile.proExpireAt),
  };
}
