import getShortBookIdentifier, { resolveBookUrl } from "../bookUrl";

const catalogUrl = "http://localhost:6500/test-lib";

test.each([
  ["ISBN", "9789512445448"],
  ["URI", "urn:X-EAN:0782376064366"]
])("shortens %s work URLs", (type, identifier) => {
  const bookUrl = `${catalogUrl}/works/${type}/${identifier}`;
  expect(getShortBookIdentifier(bookUrl, catalogUrl)).toEqual({
    type,
    identifier
  });
});

test("does not shorten work URLs from a different catalog", () => {
  expect(
    getShortBookIdentifier(
      "http://other.example/works/ISBN/9789512445448",
      catalogUrl
    )
  ).toBeUndefined();
});

test("resolves compact book route segments", () => {
  expect(resolveBookUrl(["ISBN", "9789512445448"], catalogUrl)).toBe(
    `${catalogUrl}/works/ISBN/9789512445448`
  );
});

test("resolves the old long encoded book URL", () => {
  const bookUrl = `${catalogUrl}/works/ISBN/9789512445448`;
  const oldRouteSegment = encodeURIComponent(bookUrl);

  // Next.js decodes the single catch-all segment before exposing the query.
  expect(resolveBookUrl([decodeURIComponent(oldRouteSegment)], catalogUrl)).toBe(
    bookUrl
  );
});

test("resolves legacy URI work URLs with path segments", () => {
  const bookUrl = `${catalogUrl}/works/URI/https://example.com/book`;
  expect(resolveBookUrl([bookUrl], catalogUrl)).toBe(bookUrl);
});

