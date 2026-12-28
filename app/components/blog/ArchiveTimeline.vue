<template>
    <div>
        <p v-if="!groups.length" class="empty">{{ emptyText || blog.empty }}</p>
        <template v-else>
            <nav :aria-label="blog.archive" class="mb-8 flex flex-wrap gap-2">
                <a
                    v-for="yearGroup in groups"
                    :key="yearGroup.year"
                    :href="'#year-' + yearGroup.year"
                    class="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-muted tabular-nums transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                >
                    <span class="text-reading">{{ yearGroup.year }}</span>
                    <span>{{ yearGroup.count }}</span>
                </a>
            </nav>

            <div class="space-y-10">
                <section v-for="yearGroup in groups" :key="yearGroup.year" :id="'year-' + yearGroup.year">
                    <div class="mb-4 flex items-baseline gap-3">
                        <h2 class="text-2xl font-light tracking-wide text-ink tabular-nums">{{ yearGroup.year }}</h2>
                        <span class="text-xs text-muted">{{ formatCount(blog.count, yearGroup.count) }}</span>
                    </div>

                    <div class="relative ml-2 border-l border-line pl-6 narrow:ml-1.5 narrow:pl-5">
                        <div
                            v-for="monthGroup in yearGroup.months"
                            :key="monthGroup.key"
                            class="mt-6 first:mt-0"
                        >
                            <div v-if="monthGroup.month" class="relative mb-3">
                                <span
                                    aria-hidden="true"
                                    class="absolute top-1/2 -left-[calc(1.5rem+0.5px)] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-400/70 ring-4 ring-paper narrow:-left-[calc(1.25rem+0.5px)]"
                                />
                                <h3 class="text-xs font-medium tracking-wider text-muted uppercase">
                                    {{ formatArchiveMonth(monthGroup.year, monthGroup.month, lang) }}
                                </h3>
                            </div>

                            <ul class="space-y-3">
                                <li v-for="post in monthGroup.posts" :key="post.path" class="group relative py-1">
                                    <span
                                        aria-hidden="true"
                                        class="absolute top-3 -left-[calc(1.5rem+0.5px)] size-2 -translate-x-1/2 rounded-full border border-slate-400/60 bg-paper transition-colors duration-200 group-hover:border-accent group-hover:bg-accent narrow:-left-[calc(1.25rem+0.5px)]"
                                    />
                                    <NuxtLink
                                        :to="post.path"
                                        class="flex items-baseline gap-3 wrap-anywhere hover:text-accent narrow:flex-col narrow:gap-0.5"
                                    >
                                        <time
                                            :datetime="post.published"
                                            class="w-14 shrink-0 text-xs text-muted tabular-nums narrow:w-auto"
                                            >{{ formatPostDate(post.published, lang, false) }}</time
                                        >
                                        <span
                                            class="min-w-0 flex-1 text-reading transition-colors duration-200 group-hover:text-accent"
                                            >{{ post.title }}</span
                                        >
                                    </NuxtLink>
                                    <div
                                        v-if="hasMeta(post)"
                                        class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 pl-17 text-xs text-muted narrow:pl-0"
                                    >
                                        <NuxtLink
                                            v-if="blog.showCategories && normalizeTaxonomyName(post.category)"
                                            :to="categoryPath(post.category!)"
                                            class="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-slate-300 transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                                        >
                                            <Icon
                                                name="material-symbols:folder-outline"
                                                class="text-xs"
                                                aria-hidden="true"
                                            />
                                            <span>{{ normalizeTaxonomyName(post.category) }}</span>
                                        </NuxtLink>
                                        <template v-if="blog.showTags">
                                            <NuxtLink
                                                v-for="tag in normalizeTags(post.tags)"
                                                :key="tag"
                                                :to="tagPath(tag)"
                                                class="transition-colors duration-200 hover:text-accent"
                                            >
                                                #{{ tag }}
                                            </NuxtLink>
                                        </template>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import type { ArchiveYearGroup, BlogPostSummary } from "~/utils/blog";

withDefaults(
    defineProps<{
        groups: readonly ArchiveYearGroup[];
        emptyText?: string;
    }>(),
    {
        emptyText: "",
    },
);

const { blog, lang } = useRuntimeConfig().public;

function hasMeta(post: BlogPostSummary): boolean {
    const hasCategory = Boolean(blog.showCategories && normalizeTaxonomyName(post.category));
    const hasTags = Boolean(blog.showTags && normalizeTags(post.tags).length);
    return hasCategory || hasTags;
}
</script>
