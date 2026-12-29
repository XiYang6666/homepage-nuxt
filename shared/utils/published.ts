import type { CollectionQueryBuilder } from "@nuxt/content";

export function filterPublishedPosts<T extends { published: string; path: string; draft?: boolean }>(
    query: CollectionQueryBuilder<T>,
) {
    return query
        .where("draft", "=", false)
        .where("published", "IS NOT NULL")
        .order("published", "DESC")
        .order("path", "ASC");
}
