<template>
    <div>
        <PageHeading :title="blog.categories" :subtitle="formatCount(blog.categoryCount, categories.length)" />
        <div class="reading">
            <BlogSubNav />
            <p v-if="!categories.length" class="empty">{{ blog.emptyCategories }}</p>
            <ul v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <li v-for="item in categories" :key="item.name">
                    <NuxtLink
                        :to="categoryPath(item.name)"
                        class="group flex h-full flex-col justify-between gap-3 rounded-xl border border-line bg-paper/40 p-5 wrap-anywhere transition-colors duration-200 hover:border-accent/50"
                    >
                        <div class="flex items-start justify-between gap-3">
                            <span
                                class="inline-flex min-w-0 items-center gap-2 text-base text-ink transition-colors duration-200 group-hover:text-accent"
                            >
                                <Icon
                                    name="material-symbols:folder-outline"
                                    class="shrink-0 text-lg text-muted transition-colors duration-200 group-hover:text-accent"
                                    aria-hidden="true"
                                />
                                <span class="truncate">{{ item.name }}</span>
                            </span>
                            <span
                                class="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted tabular-nums"
                            >
                                {{ formatCount(blog.count, item.count) }}
                            </span>
                        </div>
                        <div class="flex items-center justify-between gap-2 text-xs text-muted">
                            <span class="truncate">{{ item.latestPost.title }}</span>
                            <time :datetime="item.latestPublished" class="shrink-0 tabular-nums">
                                {{ formatPostDate(item.latestPublished, lang) }}
                            </time>
                        </div>
                    </NuxtLink>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
const { blog, lang, description } = useRuntimeConfig().public;
if (!blog.showCategories) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });
}

useSeoMeta({ title: `${blog.categories} · ${blog.title}`, description: blog.description || description });
const { data: posts, error } = await useAsyncData("blog-categories", () => publishedPostSummaries().all());
if (error.value) throw error.value;

const categories = computed(() => collectCategories(posts.value ?? [], lang));
</script>
