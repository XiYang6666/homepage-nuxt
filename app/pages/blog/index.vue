<template>
    <div>
        <PageHeading :title="blog.title" :subtitle="formatCount(blog.count, posts?.length ?? 0)" />
        <div class="reading">
            <BlogSubNav />
            <BlogPostList :posts="posts ?? []" group-by-year />
        </div>
    </div>
</template>

<script setup lang="ts">
const { blog, description } = useRuntimeConfig().public;
useSeoMeta({ title: blog.title, description: blog.description || description });
const { data: posts, error } = await useAsyncData("blog-index", () => publishedPostSummaries().all());
if (error.value) throw error.value;
</script>
