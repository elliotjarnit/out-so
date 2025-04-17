declare const enum ProviderType {
  YOUTUBE = "YOUTUBE",
  TIKTOK = "TIKTOK",
  INSTAGRAM = "INSTAGRAM",
}

declare interface Provider {
  id: string;
  type: ProviderType;
  platformId?: string;
  data?: Record<any, any>;
  createdAt: Date;
  updatedAt: Date;
}
