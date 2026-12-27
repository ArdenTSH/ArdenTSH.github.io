// Content collections (Phase 1.1): the text that is written in Markdown.
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Research write-ups (Phase 1.3). One Markdown file per research direction in
// src/content/research/ — the FILE NAME is the slug (neutrino.md →
// /research/neutrino). The title + one-line blurb live in
// src/config/site.ts; this file's prose is the BODY of the page. Edit a file,
// save, the page updates. Frontmatter is optional (add `updated:` if you like).
const research = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/research" }),
  schema: z.object({
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

// CV (Phase 1.4). ONE Markdown file per section in src/content/cv/ — each becomes
// its own section on /cv, ordered by `order`; `title` is the section heading and
// the body is the section's Markdown. See src/content/cv/_README.md to update it.
const cv = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/cv" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
  }),
});

export const collections = { research, cv };
