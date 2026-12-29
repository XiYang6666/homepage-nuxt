<template>
    <div class="relative isolate flex min-h-svh flex-col" :class="{ 'is-home': route.path === '/' }">
        <SiteBackground />
        <SiteHeader @search="search?.open()" />
        <BlogSearchDialog v-if="site.blog.showSearch" ref="search" />
        <main class="flex flex-1 flex-col">
            <slot />
        </main>
        <footer v-if="site.footer" class="site-footer" v-html="site.footer"></footer>
    </div>
</template>

<script setup lang="ts">
const site = useRuntimeConfig().public;
const search = useTemplateRef("search");
const route = useRoute();
</script>
