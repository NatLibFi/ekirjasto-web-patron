/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";
import { BugsnagErrorBoundary } from "analytics/bugsnag";
import ErrorComponent from "components/Error";
import { useTranslation } from "next-i18next";

export type FallbackProps = {
  error: Error;
  info: React.ErrorInfo;
  clearError: () => void;
};
type StrictFallbackComponent = (
  props: FallbackProps
) => React.ReactElement | null;
const StrictBugsnagErrorBoundary = (BugsnagErrorBoundary as unknown) as (props: {
  FallbackComponent: StrictFallbackComponent;
  children?: React.ReactNode;
}) => React.ReactElement | null;

export const DefaultFallback = ({
  error
}: FallbackProps): React.ReactElement => {
  const { t } = useTranslation();

  return (
    <ErrorComponent
      info={{
        title: `${error.name}`,
        detail: t("errorBoundary.errorComponentDetail")
      }}
    />
  );
};

type ErrorState = { error?: Error; info?: React.ErrorInfo };
const initialState: ErrorState = { error: undefined, info: undefined };
class DefaultErrorBoundary extends React.Component<
  {
    FallbackComponent: StrictFallbackComponent;
    children?: React.ReactNode;
  },
  ErrorState
> {
  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  state = initialState;

  handleClearError() {
    this.setState(initialState);
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      info: errorInfo
    });
  }

  render() {
    const { error, info } = this.state;
    const { FallbackComponent } = this.props;

    if (error && info) {
      return (
        <FallbackComponent
          clearError={this.handleClearError}
          error={error}
          info={info}
        />
      );
    }

    return this.props.children;
  }
}

export const ErrorBoundary = ({
  children,
  fallback: Fallback = DefaultFallback
}: {
  fallback?: StrictFallbackComponent;
  children?: React.ReactNode;
}): React.ReactElement => {
  if (!BugsnagErrorBoundary) {
    return (
      <DefaultErrorBoundary FallbackComponent={Fallback}>
        {children}
      </DefaultErrorBoundary>
    );
  }
  return (
    <StrictBugsnagErrorBoundary FallbackComponent={Fallback}>
      {children}
    </StrictBugsnagErrorBoundary>
  );
};

export default function withErrorBoundary<T>(
  Component: React.ComponentType<T>,
  Fallback: StrictFallbackComponent = DefaultFallback
) {
  const StrictComponent = (Component as unknown) as (
    props: T
  ) => React.ReactElement | null;
  const Wrapped = (props: any): React.ReactElement => {
    if (!BugsnagErrorBoundary) {
      return (
        <DefaultErrorBoundary FallbackComponent={Fallback}>
          <StrictComponent {...props} />
        </DefaultErrorBoundary>
      );
    }
    return (
      <StrictBugsnagErrorBoundary FallbackComponent={Fallback}>
        <StrictComponent {...props} />
      </StrictBugsnagErrorBoundary>
    );
  };

  // Format for display in DevTools
  const name = Component.displayName || Component.name;
  Wrapped.displayName = name
    ? `WithErrorBoundary(${name})`
    : "WithErrorBoundary";

  return Wrapped;
}
