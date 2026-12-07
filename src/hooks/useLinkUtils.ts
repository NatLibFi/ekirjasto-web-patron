import useLibraryContext from "components/context/LibraryContext";
import getShortBookIdentifier from "utils/bookUrl";

const trailingSlashRegex = /\/$/;

export default function useLinkUtils() {
  const { slug, catalogUrl } = useLibraryContext();

  function buildMultiLibraryLink(href: string): string {
    const fullPathname = `/${slug}${href}`.replace(trailingSlashRegex, "");
    return fullPathname;
  }

  function buildCollectionLink(collectionUrl: string) {
    // if there is no collection url, or it is the catalog root, go home
    if (
      !collectionUrl ||
      collectionUrl.replace(trailingSlashRegex, "") === catalogUrl
    ) {
      return buildMultiLibraryLink("/");
    }
    return buildMultiLibraryLink(
      `/collection/${encodeURIComponent(collectionUrl)}`
    );
  }

  function buildBookLink(bookUrl: string) {
    const shortIdentifier = getShortBookIdentifier(bookUrl, catalogUrl);
    if (shortIdentifier) {
      const encodedIdentifier = encodeURIComponent(
        shortIdentifier.identifier
      ).replace(/%3A/gi, ":");
      return buildMultiLibraryLink(
        `/book/${encodeURIComponent(shortIdentifier.type)}/${encodedIdentifier}`
      );
    }
    return buildMultiLibraryLink(`/book/${encodeURIComponent(bookUrl)}`);
  }

  return {
    buildMultiLibraryLink,
    buildCollectionLink,
    buildBookLink
  };
}
