import { For, type JSX } from "solid-js";
import { services } from "../content/services";
import type { Work } from "../content/works";
import { site } from "../site";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { WorkIcon } from "./WorkIcon";

export function TextLink(props: { href: string; children: JSX.Element }): JSX.Element {
  return (
    <a class="textlink" href={props.href}>
      {props.children}
      <Icon name="arrow" />
    </a>
  );
}

/** 英字の大見出しと日本語の小見出しを組にしたページ題。 */
export function PageTitle(props: { en: string; ja: string }): JSX.Element {
  return (
    <div class="sectTitle">
      <h1 lang="en">{props.en}</h1>
      <span>{props.ja}</span>
    </div>
  );
}

export function ServiceJump(): JSX.Element {
  return (
    <div class="jump">
      <For each={services}>
        {(service) => <TextLink href={`#${service.id}`}>{service.title}</TextLink>}
      </For>
    </div>
  );
}

export function WorkArticle(props: { work: Work }): JSX.Element {
  return (
    <article class="work">
      <WorkIcon motif={props.work.motif} />
      <div>
        <b>
          {props.work.client}
          {props.work.ledBy === "representative" ? "｜代表の担当事例" : ""}
        </b>
        <h3>{props.work.title}</h3>
        <p>{props.work.body}</p>
      </div>
    </article>
  );
}

export function EmailLink(): JSX.Element {
  return (
    <a class="email" href={`mailto:${site.contactEmail}`}>
      {site.contactEmail}
      <Icon name="arrow" />
    </a>
  );
}

export function ContactSection(): JSX.Element {
  return (
    <section id="contact">
      <div class="wrap block">
        <div class="sectTitle">
          <h2 lang="en">Contact</h2>
          <span>お問い合わせ</span>
        </div>
        <div>
          <h3>ご相談はメールでお寄せください。</h3>
          <EmailLink />
        </div>
      </div>
    </section>
  );
}

export function Footer(): JSX.Element {
  return (
    <footer class="wrap">
      <div class="foot">
        <Brand />
        <a href="#top" aria-label="ページ先頭へ">
          <Icon name="arrow" />
        </a>
      </div>
      <div class="foot small">
        <div>
          <a href="/privacy">プライバシーポリシー</a>
          <a href="/terms">利用規約</a>
          <a href="/legal/tokushoho">特定商取引法に基づく表記</a>
        </div>
        <small lang="en">© {site.brandName} Inc.</small>
      </div>
    </footer>
  );
}
