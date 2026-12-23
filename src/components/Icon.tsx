import type { JSX } from "solid-js";

export function Icon(props: { name: "arrow" | "mail" }): JSX.Element {
  return (
    <svg class="ico" aria-hidden="true">
      <use href={`#${props.name}`} />
    </svg>
  );
}

export function IconSprite(): JSX.Element {
  return (
    <svg class="sprite" width="0" height="0" aria-hidden="true">
      <defs>
        <symbol id="arrow" viewBox="0 0 24 24">
          <path d="M2 12h19m-8-8 8 8-8 8" />
        </symbol>
        <symbol id="mail" viewBox="0 0 24 24">
          <rect x="2" y="4.5" width="20" height="15" rx="2" />
          <path d="M3 6l9 7 9-7" />
        </symbol>
      </defs>
    </svg>
  );
}
