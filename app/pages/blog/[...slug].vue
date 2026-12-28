<template>
    <article v-if="post">
        <PageHeading :title="post.title">
            <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
                <time :datetime="post.published">{{ formatPostDate(post.published, lang) }}</time>
                <span v-if="post.updated && blog.updated">
                    {{ blog.updated }} <time :datetime="post.updated">{{ formatPostDate(post.updated, lang) }}</time>
                </span>
                <NuxtLink
                    v-if="blog.showCategories && normalizeTaxonomyName(post.category)"
                    :to="categoryPath(post.category!)"
                    class="inline-flex items-center gap-1 transition-colors duration-200 hover:text-accent"
                >
                    <Icon name="material-symbols:folder-outline" class="text-base" aria-hidden="true" />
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
        </PageHeading>
        <div
            class="reading pt-4"
            :class="{ 'lg:grid lg:w-11/12 lg:max-w-4xl lg:grid-cols-12 lg:gap-12': flatToc.length }"
        >
            <BlogTableOfContents v-if="flatToc.length" :items="flatToc" :article-body="articleBodyRef" />
            <div ref="articleBodyRef" class="min-w-0" :class="{ 'lg:col-span-9': flatToc.length }">
                <ContentRenderer :value="post" class="prose prose-invert article-body" />
                <NuxtLink v-if="blog.back" to="/blog" class="mt-10 inline-block text-muted hover:text-accent"
                    >← {{ blog.back }}</NuxtLink
                >
            </div>
        </div>
    </article>
</template>

<script setup lang="ts">
interface FlatTocItem {
    id: string;
    text: string;
    isChild: boolean;
}

const { blog, lang, description } = useRuntimeConfig().public;
const { slug } = useRoute().params;
const path = "/blog/" + (Array.isArray(slug) ? slug.join("/") : slug);
const { data: post, error } = await useAsyncData("post:" + path, () => publishedPosts().path(path).first());
if (error.value) throw error.value;
if (!post.value) throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: import.meta.client });

useSeoMeta({
    title: post.value.title,
    description: post.value.description || blog.description || description,
    ogType: "article",
    ogTitle: post.value.title,
    articlePublishedTime: post.value.published,
    articleModifiedTime: post.value.updated,
});

const toc = computed(() => (blog.toc && post.value?.showToc !== false ? (post.value?.body.toc?.links ?? []) : []));
const flatToc = computed<FlatTocItem[]>(() => {
    const items: FlatTocItem[] = [];
    for (const link of toc.value) {
        items.push({ id: link.id, text: link.text, isChild: false });
        for (const child of link.children ?? []) {
            items.push({ id: child.id, text: child.text, isChild: true });
        }
    }
    return items;
});

const articleBodyRef = ref<HTMLElement>();
</script>
