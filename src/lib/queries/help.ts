import { unstable_cache } from "next/cache";
import { mockHelpArticles, type HelpArticle } from "./mock-data";

const readHelpArticles = unstable_cache(
  async (): Promise<HelpArticle[]> => mockHelpArticles,
  ["campusmart-help-articles-v1"],
);

export async function getHelpArticles(): Promise<HelpArticle[]> {
  return readHelpArticles();
}

export async function getHelpArticleByPath(path: string[]): Promise<HelpArticle | null> {
  const key = path.join("/");
  const article = (await readHelpArticles()).find((item) => item.slug.join("/") === key);
  return article ?? null;
}
