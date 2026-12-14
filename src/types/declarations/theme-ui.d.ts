import type { JSX as ReactJSX } from "react";

declare module "theme-ui" {
  namespace jsx {
    namespace JSX {
      // Theme UI's classic JSX factory uses React's component types.
      type ElementType = ReactJSX.ElementType;
    }
  }
}
