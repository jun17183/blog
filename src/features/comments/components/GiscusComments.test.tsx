import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GiscusProps } from "@giscus/react";

const renderWidget = vi.fn<(props: GiscusProps) => null>(() => null);

vi.mock("@giscus/react", () => ({
  default: (props: GiscusProps) => renderWidget(props),
}));

vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "dark" }) }));

beforeEach(() => {
  vi.resetModules();
  renderWidget.mockClear();
  vi.stubEnv("NEXT_PUBLIC_GISCUS_REPO", "jun17183/blog");
  vi.stubEnv("NEXT_PUBLIC_GISCUS_REPO_ID", "R_blog");
  vi.stubEnv("NEXT_PUBLIC_GISCUS_CATEGORY_ID", "DIC_general");
});

afterEach(() => vi.unstubAllEnvs());

async function renderComments(term: string): Promise<string> {
  const { GiscusComments } = await import("./GiscusComments");
  return renderToStaticMarkup(<GiscusComments term={term} />);
}

describe("GiscusComments", () => {
  it("opens the original 2026 discussion by number and links to the other saved comment", async () => {
    const html = await renderComments("2026");

    expect(renderWidget).toHaveBeenCalledWith(expect.objectContaining({
      mapping: "number",
      term: "2",
      reactionsEnabled: "1",
    }));
    expect(html).toContain('href="https://github.com/jun17183/blog/discussions/3"');
  });

  it("opens another existing discussion directly", async () => {
    const html = await renderComments("untitled-1");

    expect(renderWidget).toHaveBeenCalledWith(expect.objectContaining({
      mapping: "number",
      term: "1",
    }));
    expect(html).not.toContain("/discussions/3");
  });

  it("allows a new post to create a discussion on its first comment or reaction", async () => {
    await renderComments("새-글");

    expect(renderWidget).toHaveBeenCalledWith(expect.objectContaining({
      mapping: "specific",
      term: "새-글",
      reactionsEnabled: "1",
      inputPosition: "top",
      theme: "transparent_dark",
      lang: "ko",
    }));
  });

  it("does not reuse discussion numbers from a different repository", async () => {
    vi.stubEnv("NEXT_PUBLIC_GISCUS_REPO", "owner/other-blog");

    const html = await renderComments("2026");

    expect(renderWidget).toHaveBeenCalledWith(expect.objectContaining({
      mapping: "specific",
      term: "2026",
    }));
    expect(html).not.toContain("github.com");
  });

  it("uses valid discussion settings when deployment variables have trailing newlines", async () => {
    vi.stubEnv("NEXT_PUBLIC_GISCUS_REPO", "jun17183/blog\n");
    vi.stubEnv("NEXT_PUBLIC_GISCUS_REPO_ID", "R_blog\n");
    vi.stubEnv("NEXT_PUBLIC_GISCUS_CATEGORY_ID", "DIC_general\n");

    const html = await renderComments("2026");

    expect(renderWidget).toHaveBeenCalledWith(expect.objectContaining({
      repo: "jun17183/blog",
      repoId: "R_blog",
      categoryId: "DIC_general",
      mapping: "number",
      term: "2",
    }));
    expect(html).toContain('href="https://github.com/jun17183/blog/discussions/3"');
  });

  it("does not load the widget without a category ID", async () => {
    vi.stubEnv("NEXT_PUBLIC_GISCUS_CATEGORY_ID", "");

    expect(await renderComments("2026")).toBe("");
    expect(renderWidget).not.toHaveBeenCalled();
  });
});
