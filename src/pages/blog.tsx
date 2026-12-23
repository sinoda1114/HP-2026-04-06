import { For, Show, type JSX } from "solid-js";
import { PageTitle, TextLink } from "../components/parts";
import { posts, type Post } from "../content/blog";

export function BlogIndexPage(): JSX.Element {
  return (
    <section class="wrap detail">
      <PageTitle en="Blog" ja="ブログ" />
      <p class="note">技術・事例・運用に関する記事を順次公開します。</p>
      <div class="page-body">
        <Show when={posts.length > 0} fallback={<p>記事を準備中です。</p>}>
          <div class="entries">
            <For each={posts}>
              {(post) => (
                <article>
                  <time datetime={post.date}>{post.date}</time>
                  <h2>
                    <a href={`/blog/${post.slug}`}>{post.title}</a>
                  </h2>
                  <p>{post.description}</p>
                </article>
              )}
            </For>
          </div>
        </Show>
      </div>
    </section>
  );
}

export function BlogPostPage(props: { post: Post }): JSX.Element {
  return (
    <section class="wrap detail">
      <time datetime={props.post.date}>{props.post.date}</time>
      <h1 class="ja">{props.post.title}</h1>
      <p class="note">{props.post.description}</p>
      <div class="page-body">
        <div class="prose" innerHTML={props.post.html} />
        <TextLink href="/blog">ブログ一覧へ</TextLink>
      </div>
    </section>
  );
}
