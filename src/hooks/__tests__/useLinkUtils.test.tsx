import * as React from "react";
import { renderHook } from "@testing-library/react-hooks";
import { LibraryProvider } from "components/context/LibraryContext";
import { fixtures } from "test-utils";
import useLinkUtils from "hooks/useLinkUtils";

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <LibraryProvider library={fixtures.libraryData}>{children}</LibraryProvider>
);

describe("useLinkUtils book links", () => {
  it("builds a short ISBN link for a catalog work", () => {
    const { result } = renderHook(() => useLinkUtils(), { wrapper });

    expect(
      result.current.buildBookLink(
        "http://test-cm.com/catalogUrl/works/ISBN/9789512445448"
      )
    ).toBe("/testlib/book/ISBN/9789512445448");
  });

  it("keeps colons readable in a short URI identifier", () => {
    const { result } = renderHook(() => useLinkUtils(), { wrapper });

    expect(
      result.current.buildBookLink(
        "http://test-cm.com/catalogUrl/works/URI/urn:X-EAN:0782376064366"
      )
    ).toBe("/testlib/book/URI/urn:X-EAN:0782376064366");
  });

  it("keeps the full URL format for URLs outside the catalog work path", () => {
    const { result } = renderHook(() => useLinkUtils(), { wrapper });

    expect(result.current.buildBookLink("http://some.book.com/")).toBe(
      "/testlib/book/http%3A%2F%2Fsome.book.com%2F"
    );
  });
});
