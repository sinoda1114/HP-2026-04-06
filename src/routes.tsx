import type { JSX } from "solid-js";
import { posts } from "./content/blog";
import { BlogIndexPage, BlogPostPage } from "./pages/blog";
import { HomePage } from "./pages/home";
import { PrivacyPage, TermsPage, TokushohoPage } from "./pages/legal";
import {
  CompanyPage,
  ContactPage,
  NotFoundPage,
  ServicesPage,
  WorksPage,
} from "./pages/main-pages";
import { site } from "./site";

export interface Page {
  path: `/${string}`;
  title: string;
  description: string;
  component: () => JSX.Element;
  /** 記事だけが持つ公開日（YYYY-MM-DD）。 */
  published?: string;
}

/** 公開ページの一覧。HTML、canonical、sitemap.xml はすべてここから作る。 */
export const pages: readonly Page[] = [
  { path: "/", title: site.title, description: site.description, component: HomePage },
  {
    path: "/company",
    title: "会社概要",
    description: `${site.brandName}の会社概要・基本情報です。`,
    component: CompanyPage,
  },
  {
    path: "/services",
    title: "サービス",
    description:
      "生成AIの導入支援、AIエージェント・検索システムの開発、クラウドの設計・運用についてご案内します。",
    component: ServicesPage,
  },
  {
    path: "/works",
    title: "実績",
    description:
      "生成AIとクラウドに関するWaalsforceと代表の参画事例を、担当した範囲に絞ってご紹介します。お客様の社名は非公開です。",
    component: WorksPage,
  },
  {
    path: "/blog",
    title: "ブログ",
    description: `${site.brandName}のブログ・お知らせです。`,
    component: BlogIndexPage,
  },
  {
    path: "/contact",
    title: "お問い合わせ",
    description: `${site.brandName}へのお問い合わせ先のご案内です。ご相談はメールで承ります。`,
    component: ContactPage,
  },
  {
    path: "/privacy",
    title: "プライバシーポリシー",
    description: `${site.brandName}の個人情報の取り扱いについてです。`,
    component: PrivacyPage,
  },
  {
    path: "/terms",
    title: "利用規約",
    description: `${site.brandName}のウェブサイト利用規約です。`,
    component: TermsPage,
  },
  {
    path: "/legal/tokushoho",
    title: "特定商取引法に基づく表記",
    description: `${site.brandName}の特定商取引法に基づく表記です。`,
    component: TokushohoPage,
  },
  ...posts.map(
    (post): Page => ({
      path: `/blog/${post.slug}`,
      title: post.title,
      description: post.description,
      component: () => <BlogPostPage post={post} />,
      published: post.date,
    }),
  ),
];

/** Cloudflare Pages が、該当するファイルのない URL に 404 で返すページ。 */
export const notFoundPage: Page = {
  path: "/404",
  title: "ページが見つかりません",
  description: "お探しのページは見つかりませんでした。",
  component: NotFoundPage,
};
