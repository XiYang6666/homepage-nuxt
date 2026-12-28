<template>
    <div>
        <PageHeading :title="blog.archive" :subtitle="formatCount(blog.count, posts?.length ?? 0)" />
        <div class="reading">
            <BlogSubNav />
            <BlogArchiveTimeline :groups="archiveGroups" />
        </div>
    </div>
</template>

<script setup lang="ts">
const { blog, description } = useRuntimeConfig().public;
useSeoMeta({ title: `${blog.archive} · ${blog.title}`, description: blog.description || description });
const { data: posts, error } = await useAsyncData("blog-archive", () => publishedPostSummaries().all());
if (error.value) throw error.value;
const archiveGroups = computed(() => groupPostsByArchive(posts.value ?? []));
</script>
