/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";
import { BookList } from "./BookList";
import Head from "next/head";
import BreadcrumbBar from "./BreadcrumbBar";
import { H3 } from "./Text";
import { AnyBook } from "interfaces";
import PageTitle from "./PageTitle";
import useUser from "components/context/UserContext";
import { PageLoader } from "components/LoadingIndicator";
import AuthProtectedRoute from "auth/AuthProtectedRoute";
import { useTranslation } from "next-i18next";
import Select from "components/Select";
import FormLabel from "components/form/FormLabel";

type MyBooksSection = "loans" | "holds" | "favorites";

const availableUntil = (book: AnyBook) =>
  book.availability?.until ? new Date(book.availability.until) : "NaN";

function sortBooksByLoanExpirationDate(books: AnyBook[]) {
  return books.sort((a, b) => {
    const aDate = availableUntil(a);
    const bDate = availableUntil(b);
    // if there is no availability info for either, compare their titles
    if (typeof aDate === "string" && typeof bDate === "string") {
      return compareTitles(a, b);
    }
    // if only one has a defined availability, it goes on top
    if (typeof aDate === "string") return 1;
    if (typeof bDate === "string") return -1;
    // if both have defined availabilities, sort by date
    if (aDate < bDate) return -1;
    if (aDate > bDate) return 1;
    // if both dates are the same, sort by title
    return compareTitles(a, b);
  });
}

function compareTitles(a: AnyBook, b: AnyBook): 0 | -1 | 1 {
  if (a.title > b.title) return 1;
  return -1;
}

export const MyBooks = (): React.ReactElement => {
  const { t } = useTranslation();
  const { loans, selected, isLoading } = useUser();
  const [activeSection, setActiveSection] = React.useState<MyBooksSection>(
    "loans"
  );
  const holds =
    loans?.filter(
      book => book.status === "reserved" || book.status === "on-hold"
    ) ?? [];
  const loanBooks =
    loans?.filter(
      book => book.status !== "reserved" && book.status !== "on-hold"
    ) ?? [];
  const sortedLoanBooks = sortBooksByLoanExpirationDate(loanBooks);
  const sortedHolds = sortBooksByLoanExpirationDate(holds);
  const noLoans = sortedLoanBooks.length === 0;
  const noHolds = sortedHolds.length === 0;
  const selectedBooksArray = selected ?? [];
  const noSelectedBooks = selectedBooksArray.length === 0;

  return (
    <AuthProtectedRoute>
      <div sx={{ flex: 1, pb: 4 }}>
        <Head>
          <title>{t("myBooks.myBooksTitle")}</title>
        </Head>

        <BreadcrumbBar currentLocation={t("myBooks.breadcrumb")} />
        <PageTitle>
          {activeSection === "loans"
            ? t("myBooks.loansTitle")
            : activeSection === "holds"
            ? t("myBooks.holdsTitle")
            : t("myBooks.favoritesTitle")}
        </PageTitle>
        <div sx={{ px: [3, 5], mb: 3, maxWidth: 420 }}>
          <FormLabel htmlFor="my-books-section-select" sx={{ mb: 1 }}>
            {t("myBooks.sectionSelectorLabel")}
          </FormLabel>
          <Select
            id="my-books-section-select"
            value={activeSection}
            onChange={event =>
              setActiveSection(event.currentTarget.value as MyBooksSection)
            }
          >
            <option value="loans">{t("myBooks.loansTitle")}</option>
            <option value="holds">{t("myBooks.holdsTitle")}</option>
            <option value="favorites">{t("myBooks.favoritesTitle")}</option>
          </Select>
        </div>
        {activeSection === "loans" &&
          (noLoans && isLoading ? (
            <PageLoader />
          ) : noLoans ? (
            <EmptySection message={t("myBooks.emptyLoans")} />
          ) : (
            <LoansContent books={sortedLoanBooks} />
          ))}
        {activeSection === "holds" &&
          (noHolds && isLoading ? (
            <PageLoader />
          ) : noHolds ? (
            <EmptySection message={t("myBooks.emptyHolds")} />
          ) : (
            <LoansContent books={sortedHolds} />
          ))}
        {activeSection === "favorites" &&
          (noSelectedBooks && isLoading ? (
            <PageLoader />
          ) : noSelectedBooks ? (
            <EmptySelected />
          ) : (
            <SelectedBooksContent books={selectedBooksArray} />
          ))}
      </div>
    </AuthProtectedRoute>
  );
};

const LoansContent = ({ books }: { books: AnyBook[] }): React.ReactElement => {
  return (
    <>
      <BookList books={books} />
    </>
  );
};

const SelectedBooksContent = ({
  books
}: {
  books: AnyBook[];
}): React.ReactElement => {
  return (
    <>
      {books.map(book => (
        <div key={book.id} sx={{ mb: 3 }}>
          <BookList books={[book]} />
        </div>
      ))}
    </>
  );
};

const EmptySection = ({ message }: { message: string }): React.ReactElement => {
  return (
    <>
      <div
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          px: [3, 5]
        }}
      >
        <H3>{message}</H3>
      </div>
    </>
  );
};

const EmptySelected = () => {
  const { t } = useTranslation();
  return (
    <>
      <div
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          px: [3, 5]
        }}
      >
        <H3>{t("myBooks.emptyFavorites")}</H3>
      </div>
    </>
  );
};

export default MyBooks;
