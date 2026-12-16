/** @jsxRuntime classic */
/** @jsx jsx */
import { jsx } from "theme-ui";
import * as React from "react";

// Ensures grouped elements have internal margins, but not external margins
// Does not work with flex-wrap

type StackProps = {
  direction?: "row" | "column";
  spacing?: number | string;
  className?: string;
  children?: React.ReactNode;
  role?: string;
};
const Stack = ({
  direction = "row",
  spacing = 2,
  children,
  className,
  role,
  ...rest
}: StackProps): React.ReactElement => {
  return (
    <div
      className={className}
      role={role}
      sx={{
        display: "flex",
        flexDirection: direction,
        "&>*": {
          mr: direction === "row" ? spacing : undefined,
          mb: direction === "column" ? spacing : undefined
        },
        "&>*:last-child": {
          mr: direction === "row" ? 0 : undefined,
          mb: direction === "column" ? 0 : undefined
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
};

export default Stack;
