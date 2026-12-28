<template>
    <div>
        <p v-if="!posts.length" class="empty">{{ emptyText || blog.empty }}</p>
        <template v-for="(post, i) in posts" :key="post.path">
            <h2
                v-if="groupByYear && post.published.slice(0, 4) !== posts[i - 1]?.published.slice(0, 4)"
                class="mt-7 text-2xl font-light text-muted tabular-nums first:mt-2"
            >
                {{ post.published.slice(0, 4) }}
            </h2>
            <article class="border-b border-line py-4 wrap-anywhere">
                <NuxtLink :to="post.path" class="group flex items-center gap-4 hover:text-accent">
                    <div
                        class="flex min-w-0 flex-1 items-center gap-4 narrow:flex-col narrow:items-start narrow:gap-0.5"
                    >
                        <time
                            class="w-24 shrink-0 text-sm text-muted tabular-nums narrow:w-auto"
                            :datetime="post.published"
                            >{{ formatPostDate(post.published, lang, !groupByYear) }}</time
                        >
                        <span class="min-w-0 flex-1">{{ post.title }}</span>
                    </div>
                    <Icon
                        class="shrink-0 text-muted transition-transform duration-200 ease-site group-hover:translate-x-0.5 group-hover:text-accent"
                        name="material-symbols:arrow-forward"
                        aria-hidden="true"
                    />
                </NuxtLink>
                <div
                    v-if="hasMeta(post)"
                    class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-28 text-xs text-muted narrow:pl-0"
                >
                    <NuxtLink
                        v-if="blog.showCategories && normalizeTaxonomyName(post.category)"
                        :to="categoryPath(post.category!)"
                        class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition-colors duration-200"
                        :class="
                            normalizeTaxonomyName(post.category) === normalizedActiveCategory
                                ? 'border-accent/50 bg-accent/10 text-accent'
                                : 'border-line text-slate-300 hover:border-accent/50 hover:text-accent'
                        "
                    >
                        <Icon name="material-symbols:folder-outline" class="text-sm" aria-hidden="true" />
                        <span>{{ normalizeTaxonomyName(post.category) }}</span>
                    </NuxtLink>
                    <template v-if="blog.showTags">
                        <NuxtLink
                            v-for="tag in normalizeTags(post.tags)"
                            :key="tag"
                            :to="tagPath(tag)"
                            class="inline-flex items-center transition-colors duration-200"
                            :class="tag === normalizedActiveTag ? 'text-accent' : 'text-muted hover:text-accent'"
                        >
                            #{{ tag }}
                        </NuxtLink>
                    </template>
                </div>
            </article>
        </template>
    </div>
</template>

<script setup lang="ts">
import type { BlogPostSummary } from "~/utils/blog";

const props = withDefaults(
    defineProps<{
        posts: readonly BlogPostSummary[];
        groupByYear?: boolean;
        emptyText?: string;
        activeCategory?: string;
        activeTag?: string;
    }>(),
    {
        groupByYear: true,
        emptyText: "",
        activeCategory: "",
        activeTag: "",
    },
);

const { blog, lang } = useRuntimeConfig().public;

const normalizedActiveCategory = computed(() => normalizeTaxonomyName(props.activeCategory));
const normalizedActiveTag = computed(() => normalizeTaxonomyName(props.activeTag));

function hasMeta(post: BlogPostSummary): boolean {
    const hasCategory = Boolean(blog.showCategories && normalizeTaxonomyName(post.category));
    const hasTags = Boolean(blog.showTags && normalizeTags(post.tags).length);
    return hasCategory || hasTags;
}
</script>
