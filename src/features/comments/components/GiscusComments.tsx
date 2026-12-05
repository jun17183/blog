"use client";

import Giscus from "@giscus/react";
import { useTheme } from "next-themes";
import type { JSX } from "react";

interface GiscusCommentsProps {
  term: string;
}

const GISCUS_REPO = process.env.NEXT_PUBLIC_GISCUS_REPO?.trim();
const GISCUS_REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID?.trim();
const GISCUS_CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID?.trim();

interface DiscussionThreads {
  number: string;
  duplicate?: string;
}

// Direct IDs keep existing comments available even when GitHub search misses a thread.
const blogDiscussions = new Map<string, DiscussionThreads>([
  ["untitled-1", { number: "1" }],
  ["2026", { number: "2", duplicate: "3" }],
]);

function isRepoName(value: string): value is `${string}/${string}` {
  return value.includes("/");
}

export function GiscusComments({ term }: GiscusCommentsProps): JSX.Element | null {
  const { resolvedTheme } = useTheme();

  if (!GISCUS_REPO || !GISCUS_REPO_ID || !GISCUS_CATEGORY_ID || !isRepoName(GISCUS_REPO)) {
    return null;
  }

  const discussion = GISCUS_REPO.toLowerCase() === "jun17183/blog"
    ? blogDiscussions.get(term)
    : undefined;

  return (
    <section className="mt-12 pt-8 border-t border-border">
      <Giscus
        key={term}
        repo={GISCUS_REPO}
        repoId={GISCUS_REPO_ID}
        category="General"
        categoryId={GISCUS_CATEGORY_ID}
        mapping={discussion ? "number" : "specific"}
        term={discussion?.number ?? term}
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={resolvedTheme === "dark" ? "transparent_dark" : "light"}
        lang="ko"
      />
      {discussion?.duplicate && (
        <a
          className="mt-4 inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          href={`https://github.com/${GISCUS_REPO}/discussions/${discussion.duplicate}`}
        >
          별도 토론에 저장된 댓글 보기
        </a>
      )}
    </section>
  );
}
