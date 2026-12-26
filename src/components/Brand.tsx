import type { JSX } from "solid-js";
import { site } from "../site";

export function Brand(): JSX.Element {
  return (
    <a href="/" class="brand">
      <img src="/logo.webp" alt="" width="144" height="144" />
      {site.brandName}
    </a>
  );
}
