

import { Lunar } from 'lunar-javascript';

export const DAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

export function formatTime(date: Date): string {
  const hour = date.getHours().toString().padStart(2, '0');
  const minute = date.getMinutes().toString().padStart(2, '0');
  return `${hour}:${minute}`;
}

export function formatFullTime(date: Date): string {
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hour = date.getHours().toString().padStart(2, '0');
  const minute = date.getMinutes().toString().padStart(2, '0');
  const second = date.getSeconds().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

export function getDayName(date: Date): string {
  return DAY_NAMES[date.getDay()];
}

export function getLunarDate(date: Date): string {
  const lunar = Lunar.fromDate(date);
  const month = lunar.getMonthInChinese();
  const day = lunar.getDayInChinese();
  return `${month}月${day}`;
}

export function getDayYi(date: Date): string[] {
  const lunar = Lunar.fromDate(date);
  return lunar.getDayYi() as string[];
}

export function getDayJi(date: Date): string[] {
  const lunar = Lunar.fromDate(date);
  return lunar.getDayJi() as string[];
}
