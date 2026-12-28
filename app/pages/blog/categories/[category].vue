<template>
    <div>
        <PageHeading :title="category" :subtitle="formatCount(blog.count, posts?.length ?? 0)" />
        <div class="reading">
            <BlogSubNav />
            <BlogPostList :posts="posts ?? []" :active-category="category" group-by-year />
            <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <NuxtLink to="/blog/categories" class="text-muted transition-colors duration-200 hover:text-accent"
                    >← {{ blog.categories }}</NuxtLink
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
if (!blog.showCategories) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

const category = decodeRouteParam(useRoute().params.category);
if (!category) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

const { data: posts, error } = await useAsyncData("blog-category:" + category, async () =>
    filterPostsByCategory(await publishedPostSummaries().all(), category),
);
if (error.value) throw error.value;
if (!posts.value?.length) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

useSeoMeta({ title: `${category} · ${blog.categories}`, description: blog.description || description });
</script>
