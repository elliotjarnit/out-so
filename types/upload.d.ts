declare const enum PrivacyStatus {
  PUBLIC = "PUBLIC",
  UNLISTED = "UNLISTED",
  PRIVATE = "PRIVATE",
}

declare const enum Branding {
  NONE = "NONE",
  ORGANIC = "ORGANIC",
  BRANDED = "BRANDED",
}

declare interface Schedule {
  [date: string]: [
    {
      videoId: string;
      to: number[];
      providerId: number;
      tags?: string[];
      privacy?: PrivacyStatus;
      platformSpecific?: {
        tiktok?: {
          canComment: boolean;
          canDuet: boolean;
          canStitch: boolean;
          branding: Branding;
          privacy: PrivacyStatus;
        }
      }
    },
  ];
}