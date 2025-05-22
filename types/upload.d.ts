declare const enum PrivacyStatusTikTok {
  PUBLIC = "PUBLIC",
  MUTUALS = "MUTUALS",
  FOLLOWERS = "FOLLOWERS",
  PRIVATE = "PRIVATE",
}

declare const enum PrivacyStatusYoutube {
  PUBLIC = "PUBLIC",
  UNLISTED = "UNLISTED",
  PRIVATE = "PRIVATE",
}

declare const enum PrivacyStatusInstagram {
  PUBLIC = "PUBLIC",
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
      to: string[];
      providerId: string;
      tags?: string[];
      platformSpecific?: {
        tiktok?: {
          canComment: boolean;
          canDuet: boolean;
          canStitch: boolean;
          branding: Branding;
          privacy: PrivacyStatusTikTok;
        }
        youtube?: {
          privacy: PrivacyStatusYoutube;
        };
        instagram?: {
          privacy: PrivacyStatusInstagram;
        };
      }
    },
  ];
}