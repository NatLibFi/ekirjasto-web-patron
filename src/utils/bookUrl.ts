export type ShortBookIdentifier = {
  type: string;
  identifier: string;
};

/** Return the identifier suffix when a work URL belongs to this catalog. */
export default function getShortBookIdentifier(
  bookUrl: string,
  catalogUrl: string
): ShortBookIdentifier | undefined {
  const catalogRoot = catalogUrl.replace(/\/$/, "");
  const worksPrefix = `${catalogRoot}/works/`;
  if (!bookUrl.startsWith(worksPrefix)) return undefined;

  const suffix = bookUrl.slice(worksPrefix.length);
  const separator = suffix.indexOf("/");
  if (separator <= 0 || separator === suffix.length - 1) return undefined;

  return {
    type: suffix.slice(0, separator),
    identifier: suffix.slice(separator + 1)
  };
}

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
