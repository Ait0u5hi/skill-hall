// Augments React's JSX types (a module file, so this adds to "react" rather than replacing it).
import type { DetailedHTMLProps, HTMLAttributes } from "react";

// <selectedcontent>, the customizable select's mirror of the chosen option (where appearance: base-select applies).
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      selectedcontent: DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
