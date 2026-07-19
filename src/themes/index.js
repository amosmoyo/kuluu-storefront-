import { lazy } from "react";

const themes = {
  "elegant-fashion": {
    Home: lazy(() => import("./elegant-fashion/Home")),
    config: require("./elegant-fashion/config").default,
  },
  "elegant-electronics": {
    Home: lazy(() => import("./elegant-electronics/Home")),
    config: require("./elegant-electronics/config").default,
  },
  "elegant-furniture": {
    Home: lazy(() => import("./elegant-furniture/Home")),
    config: require("./elegant-furniture/config").default,
  },
};

export const DEFAULT_THEME = "elegant-fashion";

export default themes;
