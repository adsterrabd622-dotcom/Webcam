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

export const encodeLink = (link: Partial<PrankLink>): string => {
  try {
    const json = JSON.stringify({
      t: link.title,
      tt: link.thumbnailType,
      ctu: link.customThumbnailUrl,
      bg: link.bgImageUrl,
      tbt: link.telegramBotToken,
      tci: link.telegramChatId,
      rt: link.redirectType,
      cru: link.customRedirectUrl
    });
    // Base64 encode supporting UTF-8 characters
    const textBytes = new TextEncoder().encode(json);
    let binary = '';
    const len = textBytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(textBytes[i]);
    }
    return 'c_' + btoa(binary);
  } catch (e) {
    return link.id || '';
  }
};

export const decodeLink = (encoded: string): PrankLink | null => {
  if (!encoded || !encoded.startsWith('c_')) return null;
  try {
    const base64 = encoded.slice(2);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const jsonStr = new TextDecoder('utf-8').decode(bytes);
    const data = JSON.parse(jsonStr);
    return {
      id: encoded,
      title: data.t,
      thumbnailType: data.tt || 'funny',
      customThumbnailUrl: data.ctu,
      bgImageUrl: data.bg,
      telegramBotToken: data.tbt,
      telegramChatId: data.tci,
      redirectType: data.rt || 'funny_video',
      customRedirectUrl: data.cru,
      createdAt: Date.now(),
      clicks: 0,
      capturesCount: 0
    };
  } catch (e) {
    return null;
  }
};
