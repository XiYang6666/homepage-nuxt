<template>
    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>

<script setup lang="ts">
const site = useRuntimeConfig().public;
useSeoMeta({
    titleTemplate: (title) => (title ? `${title} | ${site.title}` : site.title),
    description: site.description,
});
useHead({
    htmlAttrs: { lang: site.lang },
    meta: site.meta,
    link: site.favicon ? [{ rel: "icon", href: site.favicon }] : [],
});
</script>
