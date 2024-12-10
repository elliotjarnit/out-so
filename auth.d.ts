declare module "#auth-utils" {
  interface User {
    id: number;
    username: string;
    email: string;
    setupCompleted: boolean;
    emailVerified: boolean;
    profilePicture?: string;
  }

  // interface UserSession {}

  // interface SecureSessionData {}
}

export {};
