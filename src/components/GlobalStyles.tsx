/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx, Theme } from "theme-ui";
import * as React from "react";
import { Global, Interpolation } from "@emotion/react";
import asStrictComponentType from "utils/asStrictComponentType";

const StrictGlobal = asStrictComponentType(Global);

const GlobalStyles = (): React.ReactElement => (
  <StrictGlobal
    styles={(_theme: Theme): Interpolation<Theme> => ({
      body: {
        margin: 0
      }
    })}
  />
);

export default GlobalStyles;
