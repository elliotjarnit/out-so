import type {User} from "lucia";

export default function() {
  return useState<User | null>("user", () => null);
}
