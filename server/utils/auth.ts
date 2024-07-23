import { Lucia } from "lucia";
import { DrizzleSQLiteAdapter } from "@lucia-auth/adapter-drizzle";

export let lucia: any;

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

onHubReady(async () => {
  const adapter = new DrizzleSQLiteAdapter(useDrizzle(), tables.sessions, tables.users)

  lucia = new Lucia(adapter, {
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
});
