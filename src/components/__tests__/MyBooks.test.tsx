import * as React from "react";
import { render, fixtures } from "test-utils";
import { MyBooks } from "../MyBooks";
import { FulfillableBook } from "interfaces";
import { fireEvent } from "@testing-library/react";

test("shows message and button when not authenticated", () => {
  const utils = render(<MyBooks />);

  expect(
    utils.getByText("You need to be signed in to view this page.")
  ).toBeInTheDocument();
});
test("displays empty state when empty and signed in", async () => {
  const utils = render(<MyBooks />, {
    user: {
      isAuthenticated: true,
      loans: undefined,
      isLoading: false
    }
  });

  expect(
    utils.queryByText("You need to be signed in to view this page.")
  ).not.toBeInTheDocument();

  expect(utils.getByText("You have no active loans.")).toBeInTheDocument();
});

const books: FulfillableBook[] = [
  ...fixtures.makeFulfillableBooks(10),
  fixtures.mergeBook<FulfillableBook>({
    status: "fulfillable",
    fulfillmentLinks: [fixtures.epubFulfillmentLink],
    revokeUrl: "/revoke-10",
    id: "book 10",
    title: "Book Title 10",
    availability: {
      until: "Jan 2 2020",
      status: "available"
    }
  }),
  fixtures.mergeBook<FulfillableBook>({
    status: "fulfillable",
    fulfillmentLinks: [fixtures.epubFulfillmentLink],
    revokeUrl: "/revoke-11",
    id: "book 11",
    title: "Book Title 11",
    availability: {
      until: "Jan 1 2020",
      status: "available"
    }
  }),
  fixtures.mergeBook<FulfillableBook>({
    status: "fulfillable",
    fulfillmentLinks: [fixtures.epubFulfillmentLink],
    revokeUrl: "/revoke-12",
    id: "book 12",
    title: "Book Title 12",
    availability: {
      until: "Jan 1 2020",
      status: "available"
    }
  })
];

test("displays loaned or reserved books when signed in with data", async () => {
  const utils = render(<MyBooks />, {
    user: {
      isAuthenticated: true,
      loans: books,
      isLoading: false
    }
  });

  expect(utils.getByText(fixtures.makeBook(0).title)).toBeInTheDocument();
  expect(utils.getByText(fixtures.makeBook(9).title)).toBeInTheDocument();

  expect(
    utils.queryByText("You need to be signed in to view this page.")
  ).not.toBeInTheDocument();

  expect(utils.queryByText("You have no active loans.")).toBeFalsy();

  expect(utils.getByText("Book 0 author")).toBeInTheDocument();
});

test("sorts loaned books", () => {
  const utils = render(<MyBooks />, {
    user: {
      isAuthenticated: true,
      loans: books,
      isLoading: false
    }
  });
  const bookNames = utils.queryAllByText(/Book Title/);
  expect(bookNames[0]).toHaveTextContent("Book Title 11");
  expect(bookNames[1]).toHaveTextContent("Book Title 12");
  expect(bookNames[2]).toHaveTextContent("Book Title 10");
  expect(bookNames[3]).toHaveTextContent("Book Title 0");
  expect(bookNames[4]).toHaveTextContent("Book Title 1");
});

test("displays selected books when signed in with data", async () => {
  const utils = render(<MyBooks />, {
    user: {
      isAuthenticated: true,
      selected: books,
      isLoading: false
    }
  });

  fireEvent.change(utils.getByLabelText("Show"), {
    target: { value: "favorites" }
  });

  expect(utils.getByText(fixtures.makeBook(0).title)).toBeInTheDocument();
  expect(utils.getByText(fixtures.makeBook(9).title)).toBeInTheDocument();

  expect(
    utils.queryByText("You need to be signed in to view this page.")
  ).not.toBeInTheDocument();

  expect(
    utils.queryByText(
      "Your favorite books will show up here when you have any selected."
    )
  ).toBeFalsy();

  expect(utils.getByText("Book 0 author")).toBeInTheDocument();
});
