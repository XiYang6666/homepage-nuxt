<template>
    <div>
        <PageHeading :title="'#' + tag" :subtitle="formatCount(blog.count, posts?.length ?? 0)" />
        <div class="reading">
            <BlogSubNav />
            <BlogPostList :posts="posts ?? []" :active-tag="tag" group-by-year />
            <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <NuxtLink to="/blog/tags" class="text-muted transition-colors duration-200 hover:text-accent"
                    >← {{ blog.tags }}</NuxtLink
                >
                <NuxtLink
                    v-if="blog.back"
                    to="/blog"
                    class="text-muted transition-colors duration-200 hover:text-accent"
                    >← {{ blog.back }}</NuxtLink
                >
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
const { blog, description } = useRuntimeConfig().public;
if (!blog.showTags) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

const tag = decodeRouteParam(useRoute().params.tag);
if (!tag) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

const { data: posts, error } = await useAsyncData("blog-tag:" + tag, async () =>
    filterPostsByTag(await publishedPostSummaries().all(), tag),
);
if (error.value) throw error.value;
if (!posts.value?.length) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

useSeoMeta({ title: `#${tag} · ${blog.tags}`, description: blog.description || description });
</script>
