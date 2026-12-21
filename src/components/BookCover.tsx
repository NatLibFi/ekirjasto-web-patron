/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";
import { AspectRatio } from "@theme-ui/components";
import { MediumIcon } from "./MediumIndicator";
import { AnyBook } from "interfaces";
import LazyImage from "components/LazyImage";
import { useTranslation } from "next-i18next";
import asStrictComponentType from "utils/asStrictComponentType";

/**
 * This is meant to be a book cover. Primarily the image and styling,
 * along with possibly extending it to lazy load the images in the future.
 */

type ImageLoadState = "loading" | "error" | "success";
const StrictAspectRatio = asStrictComponentType(AspectRatio);

const BookCover = ({
  book,
  className,
  showMedium = false
}: {
  book: AnyBook;
  className?: string;
  showMedium?: boolean;
}): React.ReactElement => {
  const { t } = useTranslation();
  const [state, setState] = React.useState<ImageLoadState>("loading");
  const { imageUrl } = book;

  const handleError = () => setState("error");
  const handleLoad = () => setState("success");

  return (
    <div
      className={className}
      sx={{
        overflow: "hidden",
        position: "relative",
        "&>div": {
          height: "100%"
        }
      }}
      aria-label={t("bookCover.coverOfBook", { title: book.title })}
      role="img"
    >
      <StrictAspectRatio
        ratio={2 / 3}
        sx={{
          width: "100%",
          height: "100%",
          p: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "ui.gray.lightWarm"
        }}
      >
        <MediumIcon book={book} sx={{ height: "30%", fill: "ui.gray.dark" }} />
      </StrictAspectRatio>
      <LazyImage
        alt={t("bookCover.coverOfBook", { title: book.title })}
        src={imageUrl}
        onError={handleError}
        onLoad={handleLoad}
        sx={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: state === "success" ? 1 : 0,
          transition: "all 0.1s ease-in"
        }}
      />
      {showMedium && (
        <MediumIcon
          book={book}
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            borderTopRightRadius: 1,
            p: 1,
            height: "32px",
            bg: "rgba(255,255,255,0.9)"
          }}
        />
      )}
    </div>
  );
};

export default BookCover;
