import { Lucia } from "lucia";
import { DrizzleSQLiteAdapter } from "@lucia-auth/adapter-drizzle";

export function useLucia() {
  const adapter = new DrizzleSQLiteAdapter(useDrizzle(), tables.sessions, tables.users)

  const lucia = new Lucia(adapter, {
    sessionCookie: {
      attributes: {
        secure: !process.dev
      }
    },
    getUserAttributes: (attributes) => {
      return {
        username: attributes.username,
        email: attributes.email
      };
    }
  });
}

declare module "lucia" {
  interface Register {
    Lucia: typeof lucia;
    DatabaseUserAttributes: DatabaseUserAttributes;
  }
}

interface DatabaseUserAttributes {
  username: string;
  email: string;
}
