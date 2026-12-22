import { LibraryData, OPDS1, EditorialItem } from "../interfaces";
import { GetStaticProps, GetStaticPropsContext } from "next";
import {
  getAuthDocUrl,
  fetchAuthDocument,
  buildLibraryData
} from "dataflow/getLibraryData";
import ApplicationError, { PageNotFoundError } from "errors";
import extractParam from "dataflow/utils";
import { ParsedUrlQuery } from "querystring";
import track from "analytics/track";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { APP_DEFAULT_LOCALE } from "../../appLocales";

export type AppProps = {
  library?: LibraryData;
  news?: EditorialItem[];
  error?: OPDS1.ProblemDocument;
  _locale?: string;
};

export default function withAppProps(
  pageGetStaticProps?: (
    ctx: GetStaticPropsContext<ParsedUrlQuery>,
    library: LibraryData
  ) => ReturnType<GetStaticProps> | Promise<ReturnType<GetStaticProps>>,
  defaultLibSlug?: string
): GetStaticProps<AppProps> {
  return async (ctx: GetStaticPropsContext<ParsedUrlQuery>) => {
    try {
      const librarySlug = defaultLibSlug
        ? defaultLibSlug
        : extractParam(ctx.params, "library");

      if (!librarySlug)
        throw new PageNotFoundError(
          "A library slug is required to be provided in the URL. Eg: https://domain.com/:library"
        );

      const authDocUrl = await getAuthDocUrl(librarySlug);
      const authDocument = await fetchAuthDocument(authDocUrl);
      const library = buildLibraryData(authDocument, librarySlug);
      // fetch the static props for the page
      const pageResult = (await pageGetStaticProps?.(ctx, library)) ?? {
        props: {}
      };
      const pageProps = "props" in pageResult ? pageResult.props : {};

      // define the translation file namespaces
      const translationNamespaces = ["translations"];

      // define the current locale.
      // Use the locale from context,
      // or if is missing, use app's default locale
      const currentLocale = ctx.locale ?? APP_DEFAULT_LOCALE;

      // fetch translations for the current locale from the server,
      // translationNamespaces is used for finding translation keys
      const translations = await serverSideTranslations(
        currentLocale,
        translationNamespaces
      );

      return {
        ...pageResult,
        props: {
          ...pageProps,
          library,
          _locale: currentLocale,
          ...translations
        },
        // revalidate library-wide data once per hour per route
        revalidate: 60 * 60
      };
    } catch (e) {
      // if it is not already an application error, wrap it in one
      const error =
        e instanceof ApplicationError
          ? e
          : new ApplicationError(
              {
                title: "App Startup Failure",
                detail:
                  e instanceof Error
                    ? `${e.name}: ${e.message}`
                    : "Unknown error occurred fetching static props",
                status: 500
              },
              e
            );
      track.error(error, { severity: "error" });
      // Load translations for error pages as well so components rendered from
      // the error state still have an initialized i18next instance.
      const currentLocale = ctx.locale ?? APP_DEFAULT_LOCALE;
      const translations = await serverSideTranslations(currentLocale, [
        "translations"
      ]);

      return {
        props: {
          error: error.info,
          _locale: currentLocale,
          ...translations
        },
        // library data will be revalidated often for error pages.
        revalidate: 1
      };
    }
  };
}
