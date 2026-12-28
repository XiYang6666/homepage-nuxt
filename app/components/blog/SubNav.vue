<template>
    <nav
        v-if="tabs.length > 1"
        :aria-label="blog.title"
        class="mb-8 flex flex-wrap items-center justify-center gap-2 border-b border-line pb-5 text-sm"
    >
        <NuxtLink
            v-for="tab in tabs"
            :key="tab.to"
            :to="tab.to"
            :aria-current="tab.active ? 'page' : undefined"
            class="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1 transition-colors duration-200"
            :class="
                tab.active
                    ? 'border-accent/50 bg-accent/10 text-accent'
                    : 'border-line text-muted hover:border-slate-300/40 hover:text-ink'
            "
        >
            <Icon :name="tab.icon" class="text-base" aria-hidden="true" />
            <span>{{ tab.label }}</span>
        </NuxtLink>
    </nav>
</template>

<script setup lang="ts">
const { blog } = useRuntimeConfig().public;
const route = useRoute();

const normalizedPath = computed(() => route.path.replace(/\/$/, "") || "/");

const tabs = computed(() => {
    const items = [
        {
            to: "/blog",
            label: blog.all,
            icon: "material-symbols:article-outline",
            active: normalizedPath.value === "/blog",
        },
        {
            to: "/blog/archive",
            label: blog.archive,
            icon: "material-symbols:calendar-month-outline",
            active: normalizedPath.value === "/blog/archive",
        },
    ];

    if (blog.showCategories) {
        items.push({
            to: "/blog/categories",
            label: blog.categories,
            icon: "material-symbols:folder-outline",
            active:
                normalizedPath.value === "/blog/categories" ||
                normalizedPath.value.startsWith("/blog/categories/"),
        });
    }

    if (blog.showTags) {
        items.push({
            to: "/blog/tags",
            label: blog.tags,
            icon: "material-symbols:tag",
            active:
                normalizedPath.value === "/blog/tags" || normalizedPath.value.startsWith("/blog/tags/"),
        });
    }

    return items;
});
</script>
