declare module '#auth-utils' {
  interface User {
    id: number;
    username: string;
    email: string;
    setupCompleted: boolean;
  }
}

export {}