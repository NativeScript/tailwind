import { createRequire } from "module";

const require = createRequire(import.meta.url);

// PostCSS plugin order matters:
// 1. postcss-preset-env
//    Run this first so it only sees user-authored CSS, not Tailwind output.
//    If it runs last, its is/not-pseudo-class and cascade-layers polyfills can
//    chew on Tailwind v4's `:not(#\#)` specificity chains and silently
//    mangle utilities like `w-[400]`.
//
// 2. @tailwindcss/postcss
//    Tailwind v4 expansion. Pass `optimize: false` because this plugin enables
//    its built-in lightningcss optimizer whenever
//    `process.env.NODE_ENV === "production"`, which `vite build` sets even for
//    `mode: development` debug bundles.
//    lightningcss "normalizes" unitless values by appending `px`
//    (`width: 400` -> `width: 400px`).
//
// 3. @nativescript/tailwind
//    Apply NativeScript-specific selector/property rewrites:
//    `:root` -> `.ns-root, .ns-modal`, `rem` -> `px`, and removal of
//    unsupported declarations.
//
// 4. @csstools/postcss-is-pseudo-class
//    Flatten `:is()` and `:not()` because NativeScript's selector matcher does
//    not support `:is()` natively.
function createPostcssConfig() {
  try {
    const tailwindcssPostcss = require("@tailwindcss/postcss");
    const nsTailwind = require("./src/index.js");
    const postcssPresetEnv = require("postcss-preset-env");
    const postcssIsPseudoClass = require("@csstools/postcss-is-pseudo-class");

    return {
      plugins: [
        postcssPresetEnv(),
        tailwindcssPostcss({ optimize: false }),
        nsTailwind,
        postcssIsPseudoClass(),
      ],
    };
  } catch (e) {
    console.warn(
      "[ns-tailwind] Inline PostCSS chain unavailable, falling back to ./postcss.config.js. Cause:",
      e?.message ?? e,
    );
    return "./postcss.config.js";
  }
}

// Vite's `mergeConfig` shares nested objects with its result, so each call must
// return a new config: the app may change the one it gets in place.
export default () => ({
  css: {
    postcss: createPostcssConfig(),
  },
});
