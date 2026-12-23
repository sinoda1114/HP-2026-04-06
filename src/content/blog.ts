import matter from "gray-matter";
import { marked } from "marked";

export interface Post {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  html: string;
}

const sources = import.meta.glob<string>("/content/blog/*.{md,mdx}", {
  query: "?raw",
  import: "default",
  eager: true,
});

function requireText(value: unknown, field: string, file: string): string {
  if (typeof value === "string" && value.trim()) return value;
  throw new Error(`${file}: フロントマターの ${field} を文字列で指定してください`);
}

function parseDate(value: unknown, file: string): string {
  // 引用符のない日付は YAML が Date に変換する。
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))) {
    return text;
  }
  throw new Error(`${file}: フロントマターの date を YYYY-MM-DD で指定してください`);
}

function parsePost([file, source]: [string, string]): Post[] {
  const { data, content } = matter(source);
  if (data.draft) return [];
  return [
    {
      slug: file.replace(/^.*\//, "").replace(/\.mdx?$/, ""),
      title: requireText(data.title, "title", file),
      date: parseDate(data.date, file),
      description: requireText(data.description, "description", file),
      html: marked.parse(content, { async: false }),
    },
  ];
}

export const posts: readonly Post[] = Object.entries(sources)
  .flatMap(parsePost)
  .toSorted((a, b) => b.date.localeCompare(a.date));
