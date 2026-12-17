/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";
import { Spinner } from "theme-ui";
import { H2 } from "./Text";
import { useTranslation } from "next-i18next";
import asStrictComponentType from "utils/asStrictComponentType";

const StrictSpinner = asStrictComponentType(Spinner);

const LoadingIndicator = ({
  color = "ui.black",
  ...props
}): React.ReactElement => {
  return <StrictSpinner color={color} {...props} />;
};

export const PageLoader = (): React.ReactElement => {
  const { t } = useTranslation();
  return (
    <div
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        flex: "1 0 auto"
      }}
    >
      <LoadingIndicator />
      <H2 sx={{ fontSize: 2 }}>{t("loadingIndicator.loading")}</H2>
    </div>
  );
};

export default LoadingIndicator;
