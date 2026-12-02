/** Resolve either a short catch-all route or the legacy full URL route. */
export function resolveBookUrl(
  route: string | string[] | undefined,
  catalogUrl: string
): string | undefined {
  if (typeof route === "string") return route;
  if (!route?.length) return undefined;

  // A single catch-all segment is a legacy encoded full work URL.
  if (route.length === 1) return route[0];

  // Short URLs are /book/{identifier type}/{identifier}.
  const catalogRoot = catalogUrl.replace(/\/$/, "");
  return `${catalogRoot}/works/${route.join("/")}`;
}
