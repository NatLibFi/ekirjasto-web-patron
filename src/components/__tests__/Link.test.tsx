import * as React from "react";
import { render } from "test-utils";
import Link from "../Link";

test("Renders expected styles", () => {
  const utils = render(<Link href="/somewhere">click here</Link>);
  expect(utils.getByText("click here")).toMatchSnapshot();
});
test("Renders proper href with standard next.js href prop", () => {
  const utils = render(<Link href="/somewhere-new">click here</Link>);
  expect(utils.getByText("click here")).toHaveAttribute(
    "href",
    "/testlib/somewhere-new"
  );
});
test("Renders proper href with standard next.js href props", () => {
  const utils = render(<Link href="/some-page">click here</Link>);
  expect(utils.getByText("click here")).toHaveAttribute(
    "href",
    "/testlib/some-page"
  );
});
test("Renders proper href with bookUrl prop", () => {
  const utils = render(<Link bookUrl="http://some.book.com/">click here</Link>);
  expect(
    utils.getByText("click here").closest("a")?.href
  ).toMatchInlineSnapshot(
    `"http://test-domain.com/testlib/book/http%3A%2F%2Fsome.book.com%2F"`
  );
});
test("Uses a short identifier path for catalog work URLs", () => {
  const utils = render(
    <Link bookUrl="http://test-cm.com/catalogUrl/works/ISBN/9789512445448">
      click here
    </Link>
  );
  expect(utils.getByText("click here").closest("a")).toHaveAttribute(
    "href",
    "/testlib/book/ISBN/9789512445448"
  );
});
test("Keeps colons readable in short URI identifiers", () => {
  const utils = render(
    <Link bookUrl="http://test-cm.com/catalogUrl/works/URI/urn:X-EAN:0782376064366">
      click here
    </Link>
  );
  expect(utils.getByText("click here").closest("a")).toHaveAttribute(
    "href",
    "/testlib/book/URI/urn:X-EAN:0782376064366"
  );
});
test("Renders proper href with collectionUrl prop", () => {
  const utils = render(
    <Link collectionUrl="http://some.collection.com/">click here</Link>
  );
  expect(
    utils.getByText("click here").closest("a")?.href
  ).toMatchInlineSnapshot(
    `"http://test-domain.com/testlib/collection/http%3A%2F%2Fsome.collection.com%2F"`
  );
});
test("When collectionUrl is your base url, links to home", () => {
  const utils = render(
    <Link collectionUrl="http://test-cm.com/catalogUrl">click here</Link>
  );
  expect(utils.getByText("click here").closest("a")?.href).toEqual(
    "http://test-domain.com/testlib"
  );
});

test("When collectionUrl is your base url (with slash), links to home", () => {
  const utils = render(
    <Link collectionUrl="http://test-cm.com/catalogUrl/">click here</Link>
  );
  expect(utils.getByText("click here").closest("a")?.href).toEqual(
    "http://test-domain.com/testlib"
  );
});
