import type { JSX } from "solid-js";
import { site } from "../site";

export function Brand(): JSX.Element {
  return (
    <a href="/" class="brand">
      <img src="/favicon-source.png" alt="" width="400" height="400" />
      {site.brandName}
    </a>
  );
}
