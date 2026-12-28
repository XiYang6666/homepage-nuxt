<template>
    <div>
        <PageHeading :title="blog.tags" :subtitle="formatCount(blog.tagCount, tags.length)" />
        <div class="reading">
            <BlogSubNav />
            <p v-if="!tags.length" class="empty">{{ blog.emptyTags }}</p>
            <ul v-else class="flex flex-wrap gap-3">
                <li v-for="item in tags" :key="item.name">
                    <NuxtLink
                        :to="tagPath(item.name)"
                        class="group inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-paper/40 px-4 py-1.5 text-sm wrap-anywhere transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                    >
                        <span><span class="text-muted transition-colors duration-200 group-hover:text-accent">#</span>{{ item.name }}</span>
                        <span class="text-xs text-muted tabular-nums">{{ item.count }}</span>
                    </NuxtLink>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
const { blog, lang, description } = useRuntimeConfig().public;
if (!blog.showTags) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

useSeoMeta({ title: `${blog.tags} · ${blog.title}`, description: blog.description || description });
const { data: posts, error } = await useAsyncData("blog-tags", () => publishedPostSummaries().all());
if (error.value) throw error.value;

const tags = computed(() => collectTags(posts.value ?? [], lang));
</script>
