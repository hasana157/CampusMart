import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getHelpArticleByPath, getHelpArticles } from "@/lib/queries/help";

export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getHelpArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export default async function HelpPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const article = await getHelpArticleByPath(slug ?? []);
  if (!article) notFound();

  const articles = await getHelpArticles();
  const related = articles.filter((item) => item.slug.length > 0 && item.slug.join("/") !== article.slug.join("/"));

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="text-sm font-medium text-primary">Help centre</p>
        <h1 className="text-3xl font-bold tracking-tight">{article.title}</h1>
        <p className="text-muted-foreground">{article.description}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{article.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 leading-7 text-muted-foreground">
          {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </CardContent>
      </Card>
      <nav aria-label="Help topics" className="space-y-2">
        <h2 className="text-lg font-semibold">Help topics</h2>
        <ul className="flex flex-wrap gap-3">
          {related.map((item) => (
            <li key={item.slug.join("/")}>
              <Link
                href={`/help/${item.slug.join("/")}`}
                className="rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
