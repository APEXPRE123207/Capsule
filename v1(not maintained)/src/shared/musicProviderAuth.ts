/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 *     /eIsland
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](    )
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 */




export type MusicProviderId = 'qishui';


export type MusicProviderAuthState =
  | 'idle'
  | 'waiting'
  | 'scanned'
  | 'confirmed'
  | 'expired'
  | 'rate_limited'
  | 'mfa_cancelled'
  | 'error';


export interface MusicProviderAuthStatus {
  provider: MusicProviderId;
  loggedIn: boolean;
  state: MusicProviderAuthState;
  retryAfterMs: number;
  errorCode?: string;
  message?: string;
}


export interface MusicProviderQrCodeResult extends MusicProviderAuthStatus {
  token: string;
  qrContent: string;
  expiresAt: number | null;
}