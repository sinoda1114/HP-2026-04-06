import { createSignal, For, onCleanup, onMount, type JSX } from "solid-js";
import { Brand } from "./Brand";
import { Icon } from "./Icon";

const NAV_ITEMS = [
  { href: "/services", label: "サービス" },
  { href: "/works", label: "実績" },
  { href: "/company", label: "会社概要" },
  { href: "/blog", label: "ブログ" },
] as const;

export function Header(props: { path: string }): JSX.Element {
  let menu!: HTMLButtonElement;
  let nav!: HTMLElement;
  const [open, setOpen] = createSignal(false);
  const current = (href: string) => (props.path === href ? "page" : undefined);

  onMount(() => {
    const closeOutside = (event: MouseEvent) => {
      if (!menu.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !open()) return;
      setOpen(false);
      menu.focus();
    };
    document.addEventListener("click", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    onCleanup(() => {
      document.removeEventListener("click", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    });
  });

  return (
    <header>
      <div class="wrap head">
        <Brand />
        <nav ref={nav} id="nav" aria-label="メイン" classList={{ open: open() }}>
          <For each={NAV_ITEMS}>
            {(item) => (
              <a href={item.href} aria-current={current(item.href)}>
                {item.label}
              </a>
            )}
          </For>
        </nav>
        <a href="/contact" class="contact-link" aria-current={current("/contact")}>
          <Icon name="mail" />
          お問い合わせ
        </a>
        <button
          type="button"
          id="menu"
          ref={menu}
          aria-controls="nav"
          aria-expanded={open()}
          aria-label="メニュー"
          onClick={(event) => {
            setOpen((value) => !value);
            if (open() && event.detail === 0) nav.querySelector("a")?.focus();
          }}
        >
          <i />
          <i />
        </button>
      </div>
    </header>
  );
}
