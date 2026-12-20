




export interface WallpaperMarketItem {

  id: number;

  ownerUsername: string;

  ownerAvatar?: string;

  title: string;

  description: string;

  type: 'image' | 'video';

  status: string;

  originalUrl?: string;

  thumb320Url?: string;

  thumb720Url?: string;

  thumb1280Url?: string;

  durationMs?: number;

  frameRate?: number;

  tagsText?: string;

  copyrightInfo?: string;

  ratingAvg?: number;

  ratingCount?: number;

  downloadCount?: number;

  applyCount?: number;

  createdAt?: string;

  publishedAt?: string;
}


export interface WallpaperMarketListData {

  items: WallpaperMarketItem[];

  total?: number;
}


export interface UploadWallpaperPayload {

  title: string;

  description?: string;

  tags?: string;

  type?: 'image' | 'video';

  copyrightDeclared: boolean;

  copyrightInfo?: string;

  width?: number;

  height?: number;

  durationMs?: number;

  frameRate?: number;

  original: File;

  thumb320: File;

  thumb720: File;

  thumb1280: File;
}


export interface UploadWallpaperOptions {

  onUploadProgress?: (percent: number) => void;
}


export interface WallpaperTagItem {

  id: number;

  name: string;

  slug: string;

  usageCount?: number;
}
