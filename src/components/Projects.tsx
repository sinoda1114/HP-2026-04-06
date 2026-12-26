import { For, Show, type JSX } from "solid-js";
import { TextLink } from "./parts";

interface Project {
  /** 何に使うアプリかがすぐわかる見出し。 */
  title: string;
  /** 元のアプリ名。見出しの下に（）で添える。 */
  name: string;
  body: string;
  /** 提供状況や公式製品との区別など、誤解を防ぐ一言。 */
  note?: string;
  /** public/ から見た画像のパス。横長 16:10 で用意する。 */
  image: string;
  /** 公開中で、案内してよいサイトの URL。 */
  site?: string;
  /** 注目例。広い画面では1段を使い、画像と本文を左右に並べる。 */
  featured?: boolean;
}

const projects: readonly Project[] = [
  {
    title: "サッカーの試合日程・結果と優勝予想",
    name: "MatchFav",
    body: "2026年サッカーワールドカップの非公式ファンサイト。グループリーグから決勝までの日程と結果を掲載。お気に入りのチームでの絞り込みや優勝予想が可能。日本語・英語・スペイン語・ポルトガル語・中国語の5言語に対応。",
    image: "/apps/matchfav.webp",
    site: "https://matchfav.com/",
    featured: true,
  },
  {
    title: "経費・請求書の管理",
    name: "マイ経理 for freee",
    body: "freeeの未処理明細と自動登録ルールを条件で絞り込んで確認。経費の登録と定型請求書の作成にも対応。",
    note: "freeeの公式製品ではありません。",
    image: "/apps/accounting.webp",
  },
  {
    title: "AIを使った特許検索・調査",
    name: "Patent Search Assistant",
    body: "検索キーワードの類義語や関連語をAIが提案し、その中から人が検索語を選んで公開特許を検索。見つけた文献をもとに、次の検索語を探したり、引用文献をたどったりする機能も搭載。",
    note: "現在は提供していません。",
    image: "/apps/patents.webp",
  },
  {
    title: "市バスの直通ルート検索",
    name: "市バスかんたん検索",
    body: "名古屋と横浜の市バスで、出発地から目的地まで乗り換えずに行ける路線を検索。発車時刻の確認や停留所のお気に入り登録にも対応。",
    image: "/apps/bus.webp",
  },
  {
    title: "AIツールの利用状況を一括表示",
    name: "AI Usage Monitor",
    body: "Claude、Codex、Cursorの利用状況とリセット時刻を一覧で確認できるChrome拡張機能。",
    image: "/apps/usage.webp",
  },
];

function ProjectImage(props: { title: string; image: string }): JSX.Element {
  return (
    <a
      class="project-image"
      href={props.image}
      target="_blank"
      rel="noopener"
      aria-label={`「${props.title}」の画面を拡大（別タブで開きます）`}
    >
      <img
        src={props.image}
        alt={`「${props.title}」の画面`}
        width="1600"
        height="1000"
        loading="lazy"
      />
      <span class="project-zoom">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.7 11.2L21 21M10.5 7.5v6m-3-3h6" />
        </svg>
      </span>
    </a>
  );
}

/** /works の開発したアプリ。article は実績専用なので、ここではリストで組む。 */
export function ProjectsSection(): JSX.Element {
  return (
    <div id="projects" class="block projects">
      <div class="projects-head">
        <h2>開発したアプリ</h2>
        <TextLink href="/services#development">開発チーム向けの支援を見る</TextLink>
      </div>
      <p class="projects-lead">お客様の案件とは別に開発したアプリをご紹介します。</p>
      <p class="projects-caution">
        一部の画面にはデモ用のデータを使用しています。現在は提供していないアプリも含みます。
      </p>
      <ul class="project-list">
        <For each={projects}>
          {(project) => (
            <li classList={{ "project-featured": project.featured }}>
              <ProjectImage title={project.title} image={project.image} />
              <div>
                <h3>{project.title}</h3>
                <p class="project-name">{`（${project.name}）`}</p>
                <p>{project.body}</p>
                <Show when={project.note}>
                  <p class="project-note">{project.note}</p>
                </Show>
                <Show when={project.site}>
                  {(site) => <TextLink href={site()}>{`${project.name}を見る`}</TextLink>}
                </Show>
              </div>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

export function ProjectsJump(): JSX.Element {
  return (
    <div class="jump projects-jump">
      <TextLink href="#projects">開発したアプリ</TextLink>
    </div>
  );
}

/** トップの実績欄に添える控えめな導線。 */
export function ProjectsMore(): JSX.Element {
  return (
    <div class="projects-more">
      <a class="textlink home-nav" href="/works#projects">開発したアプリを表示</a>
    </div>
  );
}

/** /services の「生成AIの導入支援」に続けて置く、開発チーム向けの紹介。 */
export function DevelopmentSupport(): JSX.Element {
  return (
    <div id="development" class="support">
      <h3>開発チームのAI活用支援</h3>
      <p>Waalsforceでは日々の開発にClaude Code、Codex、Cursorを活用。</p>
      <p>
        お客様の開発課題を一つ取り上げ、実装やテストのどこにAIを取り入れるかをチームとともに検証。
        AIが書いたコードを別のAIでレビューし、自動テストを経て人が変更を承認するまでの手順を整備。
      </p>
      <TextLink href="/works#projects">開発したアプリを見る</TextLink>
    </div>
  );
}
