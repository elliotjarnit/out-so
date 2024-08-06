import { Lucia } from "lucia";
import { DrizzleSQLiteAdapter } from "@lucia-auth/adapter-drizzle";

export function useLucia(): Promise<Lucia> {
  return new Promise(resolve => {
    onHubReady(async () => {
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

      resolve(lucia);
    });
  });
}

declare module "lucia" {
  interface Register {
    Lucia: Lucia<Record<never, never>, DatabaseUserAttributes>;
    DatabaseUserAttributes: DatabaseUserAttributes;
  }
}

interface DatabaseUserAttributes {
  username: string;
  email: string;
}
