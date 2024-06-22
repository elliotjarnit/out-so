export default defineEventHandler((event) => {
  const fet = fetch("https://httpbin.org/get");
  return fet;
});
