export interface PrankLink {
  id: string;
  title: string;
  thumbnailType: 'funny' | 'scary' | 'gaming' | 'clickbait' | 'romance';
  customThumbnailUrl?: string;
  bgImageUrl?: string; // Custom background image URL
  telegramBotToken?: string; // Optional Telegram Bot Token
  telegramChatId?: string; // Optional Telegram Chat ID
  redirectType: 'funny_video' | 'scary_jump' | 'meme' | 'rickroll' | 'custom';
  customRedirectUrl?: string;
  createdAt: number;
  clicks: number;
  capturesCount: number;
}

export interface Capture {
  id: string;
  linkId: string;
  linkTitle: string;
  photoData: string; // Base64 jpeg or svg
  userAgent: string;
  timestamp: number;
}

export type Language = 'bn' | 'en';
