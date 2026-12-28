<template>
    <header
        class="page-heading shell flex flex-col items-center justify-center pt-7 pb-6 text-center wrap-anywhere after:mt-6 after:h-px after:w-72 after:max-w-4/5 after:bg-slate-300/25"
    >
        <h1 class="text-2xl leading-snug tracking-wide text-balance sm:text-3xl lg:text-4xl">{{ title }}</h1>
        <div v-if="subtitle || $slots.default" class="mt-2.5 text-sm whitespace-pre-line text-slate-300">
            <slot>{{ subtitle }}</slot>
        </div>
    </header>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>();
</script>

<style scoped>
.page-heading {
    min-height: calc(var(--cover-height) - var(--bar));
}
</style>
