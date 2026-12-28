<template>
    <NuxtLayout>
        <div class="text-center">
            <PageHeading :title="String(error.status)" :subtitle="message" />
            <button
                type="button"
                class="my-8 cursor-pointer rounded-full border border-slate-600 px-6 py-2"
                @click="clearError({ redirect: '/' })"
            >
                {{ labels.home }}
            </button>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from "#app";
const { error } = defineProps<{ error: NuxtError }>();
const { labels, title, lang } = useRuntimeConfig().public;
const message = error.status === 404 ? labels.notFound : labels.unavailable;
useHead({ title: message + " · " + title, htmlAttrs: { lang } });
</script>
