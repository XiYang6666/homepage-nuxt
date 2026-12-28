import { defineCollection, defineContentConfig, z } from "@nuxt/content";

export default defineContentConfig({
    collections: {
        blog: defineCollection({
            type: "page",
            source: { include: "blog/**/*.md", exclude: ["**/*.draft.md", "**/*.draft/**"] },
            schema: z.object({
                published: z.string(),
                updated: z.string().optional(),
                category: z.string().optional(),
                tags: z.array(z.string()).default([]),
                draft: z.boolean().default(false),
                showToc: z.boolean().default(true),
            }),
        }),
    },
});
