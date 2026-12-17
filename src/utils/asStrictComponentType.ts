import * as React from "react";

/**
 * This is a temporary compatibility layer
 * for legacy third-party component typings.
 * In this project, legacy typings mainly come from
 * older React component libraries such as Theme UI and Ariakit.
 * Their declarations may describe a component as returning
 * a ReactNode instead of a JSX-compatible React element.
 * This layer should be removed once the related dependencies expose
 * correct JSX-compatible React 18 typings.
 */

// Narrows legacy third-party component declarations
// to the JSX contract use by the React 18 application.
const asStrictComponentType = <Props>(
  component: React.ComponentType<Props>
): ((props: Props) => React.ReactElement | null) =>
  (component as unknown) as (props: Props) => React.ReactElement | null;

export default asStrictComponentType;
