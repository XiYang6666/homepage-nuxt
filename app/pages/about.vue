<template>
    <div>
        <PageHeading :title="about.title" :subtitle="about.subtitle || site.ownerFormerName" />
        <div class="reading">
            <div v-if="html" class="prose prose-invert article-body" v-html="html"></div>
            <p v-else class="empty">{{ error ? site.labels.unavailable : about.empty }}</p>
        </div>
    </div>
</template>

<script setup lang="ts">
const site = useRuntimeConfig().public;
const { about } = site;
useSeoMeta({ title: about.title });
const { data: html, error } = await useFetch<string>("/api/getAbout", {
    query: { format: "html" },
    responseType: "text",
});
</script>
