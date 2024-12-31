import { consola } from "consola";
import { colorize } from "consola/utils";

export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  const path = url.pathname;
  if (!path.startsWith("/api")) return;

  let method;
  switch (event.method) {
    case "GET":
      method = colorize("greenBright", event.method);
      break;
    case "POST":
      method = colorize("blueBright", event.method);
      break;
    case "PUT":
      method = colorize("yellowBright", event.method);
      break;
    case "DELETE":
      method = colorize("redBright", event.method);
      break;
    default:
      method = event.method;
      break;
  }
  consola.info(
    `${colorize("bold", method)} ${colorize("blackBright", "-")} ${colorize("blue", path)}`,
  );
});
