/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";
import {
  AnyFullfillment,
  DownloadFulfillment,
  ReadExternalFulfillment,
  ReadInternalFulfillment
} from "utils/fulfill";
import { FulfillableBook } from "interfaces";
import track from "analytics/track";
import SvgDownload from "icons/Download";
import SvgExternalLink from "icons/ExternalOpen";
import { useRouter } from "next/router";
import { Text } from "components/Text";
import Button from "components/Button";
import useLibraryContext from "components/context/LibraryContext";
import useUser from "components/context/UserContext";
import downloadFile from "dataflow/download";
import useError from "hooks/useError";
import useLinkUtils from "hooks/useLinkUtils";
import { useTranslation } from "next-i18next";

const FulfillmentButton = ({
  details,
  book,
  isPrimaryAction
}: {
  details: AnyFullfillment;
  book: FulfillableBook;
  isPrimaryAction: boolean;
}): React.ReactElement | null => {
  switch (details.type) {
    case "download":
      return (
        <DownloadButton
          details={details}
          title={book.title}
          isPrimaryAction={isPrimaryAction}
        />
      );
    case "read-online-internal":
      return (
        <ReadOnlineInternal
          details={details}
          isPrimaryAction={isPrimaryAction}
          trackOpenBookUrl={book.trackOpenBookUrl}
          isAudiobook={book.format === "Audiobook"}
        />
      );
    case "read-online-external":
      return (
        <ReadOnlineExternal
          details={details}
          isPrimaryAction={isPrimaryAction}
          trackOpenBookUrl={book.trackOpenBookUrl}
          isAudiobook={book.format === "Audiobook"}
        />
      );
    case "unsupported":
      return null;
  }
};

export default FulfillmentButton;

function getButtonStyles(isPrimaryAction: boolean) {
  return isPrimaryAction
    ? ({
        variant: "filled",
        color: "brand.primary"
      } as const)
    : ({
        variant: "ghost",
        color: "ui.gray.extraDark"
      } as const);
}

const ReadOnlineExternal = ({
  details,
  isPrimaryAction,
  trackOpenBookUrl,
  isAudiobook
}: {
  details: ReadExternalFulfillment;
  isPrimaryAction: boolean;
  isAudiobook: boolean;
  trackOpenBookUrl: string | null;
}): React.ReactElement => {
  const { catalogUrl } = useLibraryContext();
  const { token } = useUser();
  const [loading, setLoading] = React.useState(false);
  const { error, handleError, clearError } = useError();
  const { t } = useTranslation();
  const { locale } = useRouter();

  async function open() {
    setLoading(true);
    clearError();
    try {
      // the url may be behind indirection, so we fetch it with the
      // provided function
      const { url: externalReaderUrl } = await details.getLocation(
        catalogUrl,
        token,
        locale
      );

      // we are about to open the book, so send a track event
      track.openBook(trackOpenBookUrl);
      setLoading(false);
      window.open(externalReaderUrl);
    } catch (e) {
      setLoading(false);
      handleError(e);
    }
  }
  return (
    <>
      <Button
        {...getButtonStyles(isPrimaryAction)}
        iconLeft={SvgExternalLink}
        onClick={open}
        loading={loading}
        loadingText={t("fulfillmentButton.opening")}
      >
        {isAudiobook ? t("fulfill.listenOnline") : t(details.buttonLabel)}
      </Button>
      {error && <Text sx={{ color: "ui.error" }}>{error}</Text>}
    </>
  );
};

const ReadOnlineInternal = ({
  details,
  isPrimaryAction,
  trackOpenBookUrl,
  isAudiobook
}: {
  details: ReadInternalFulfillment;
  trackOpenBookUrl: string | null;
  isAudiobook: boolean;
  isPrimaryAction: boolean;
}): React.ReactElement => {
  const router = useRouter();
  const { buildMultiLibraryLink } = useLinkUtils();

  const internalLink = buildMultiLibraryLink(details.url);
  const { t } = useTranslation();

  function open() {
    track.openBook(trackOpenBookUrl);
    router.push(internalLink, undefined, { shallow: true });
  }
  return (
    <Button {...getButtonStyles(isPrimaryAction)} onClick={open}>
      {isAudiobook
        ? t("fulfillmentButton.listen")
        : t("fulfillmentButton.read")}
    </Button>
  );
};

const DownloadButton = ({
  details,
  title,
  isPrimaryAction
}: {
  details: DownloadFulfillment;
  title: string;
  isPrimaryAction: boolean;
  style?: React.CSSProperties;
}): React.ReactElement => {
  const { buttonLabel } = details;
  const [loading, setLoading] = React.useState(false);
  const { error, handleError, clearError } = useError();
  const { catalogUrl } = useLibraryContext();
  const { token } = useUser();
  const { t } = useTranslation();
  const { locale } = useRouter();

  async function download() {
    setLoading(true);
    clearError();
    try {
      const {
        url: downloadUrl,
        token: downloadToken,
        lcpContentType
      } = await details.getLocation(catalogUrl, token, locale);

      const downloadContentType = lcpContentType ?? details?.contentType;
      await downloadFile(
        downloadUrl,
        title,
        downloadContentType,
        downloadToken
      );
    } catch (e) {
      setLoading(false);
      handleError(e);
    }
    setLoading(false);
  }

  return (
    <>
      <Button
        onClick={download}
        {...getButtonStyles(isPrimaryAction)}
        iconLeft={SvgDownload}
        loading={loading}
        loadingText={t("fulfillmentButton.downloading")}
      >
        {t(buttonLabel)}
      </Button>
      {error && <Text sx={{ color: "ui.error" }}>{error}</Text>}
    </>
  );
};
