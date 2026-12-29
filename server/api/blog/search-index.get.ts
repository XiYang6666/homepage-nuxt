import { queryCollection } from "@nuxt/content/server";
import type { SearchDocument } from "../../../shared/types/search";
import { searchSections } from "../../util/search";

export default defineEventHandler(async (event): Promise<SearchDocument[]> => {
    const { blog } = useRuntimeConfig(event).public;
    if (!blog.showSearch) throw createError({ statusCode: 404 });
    const posts = await filterPublishedPosts(queryCollection(event, "blog"))
        .select("path", "title", "published", "description", "category", "tags", "body")
        .all();
    return posts.map(({ body, category, tags, ...post }) => ({
        ...post,
        category: blog.showCategories ? category : undefined,
        tags: blog.showTags ? tags : undefined,
        sections: searchSections(body.value),
    }));
});
