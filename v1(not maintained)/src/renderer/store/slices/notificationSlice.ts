



import type { StateCreator } from 'zustand';
import type { NotificationSlice } from '../types';
import { emptyNotification } from '../constants/defaults';

export const createNotificationSlice: StateCreator<
  NotificationSlice,
  [],
  [],
  NotificationSlice
> = () => ({
  notification: emptyNotification,
});