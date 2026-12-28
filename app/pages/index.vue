<template>
    <div class="shell flex flex-1 flex-col">
        <section class="my-auto py-16 wrap-anywhere compact:py-12">
            <h1 class="text-5xl leading-tight font-light tracking-tight sm:text-6xl lg:text-7xl compact:text-4xl">
                <span
                    class="mb-1.5 block text-lg leading-snug font-normal tracking-wide text-slate-200 sm:text-xl"
                    v-if="home.greeting"
                >
                    {{ home.greeting }}
                </span>
                {{ site.ownerName }}
            </h1>
            <p
                v-if="home.bio"
                class="mt-5 max-w-xl leading-loose text-pretty whitespace-pre-line text-slate-200 text-shadow-md text-shadow-slate-950/60 compact:mt-4 compact:text-sm compact:leading-relaxed"
            >
                {{ home.bio }}
            </p>
            <div
                v-if="home.actions.length"
                class="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 compact:mt-5 compact:gap-x-4"
            >
                <NuxtLink
                    v-for="(action, i) in home.actions"
                    :key="action.link"
                    class="group flex min-h-11 items-center text-nav hover:text-accent"
                    :class="
                        i
                            ? 'gap-1 text-slate-300'
                            : 'gap-4 rounded-full border border-sky-100/50 bg-sky-100/5 px-5 py-1.5 text-white transition-colors duration-200 hover:bg-sky-100/15 compact:gap-2.5 compact:px-4'
                    "
                    :to="action.link"
                    :target="action.target"
                    :external="action.external"
                >
                    {{ action.name }}
                    <Icon
                        class="text-lg transition-transform duration-250 ease-site group-hover:translate-x-1"
                        :name="i ? 'material-symbols:chevron-right' : 'material-symbols:arrow-forward'"
                        aria-hidden="true"
                    />
                </NuxtLink>
            </div>
        </section>
        <div
            v-if="latest || site.socials.length"
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line py-4 compact:py-1.5"
        >
            <NuxtLink
                v-if="latest"
                :to="latest.path"
                class="flex min-h-11 min-w-0 max-w-full items-center gap-3 text-sm text-slate-200 hover:text-accent"
            >
                <span class="shrink-0 border-r border-sky-100/30 pr-3.5 text-xs leading-tight text-muted">{{
                    home.latestLabel
                }}</span>
                <span class="truncate">{{ latest.title }}</span>
                <Icon name="material-symbols:arrow-outward" aria-hidden="true" />
            </NuxtLink>
            <ul v-if="site.socials.length" class="flex flex-wrap items-center gap-1">
                <li v-for="social in site.socials" :key="social.link">
                    <a
                        class="flex size-11 items-center justify-center text-2xl hover:text-accent"
                        :href="social.link"
                        target="_blank"
                        rel="noopener noreferrer"
                        :aria-label="social.label || social.icon.split(':').pop()"
                        :title="social.label"
                    >
                        <Icon :name="social.icon" />
                    </a>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
const site = useRuntimeConfig().public;
const { home } = site;
const { data } = await useAsyncData("blog-latest", () =>
    home.latestLabel ? publishedPosts().select("path", "title").limit(1).all() : Promise.resolve([]),
);
const latest = computed(() => data.value?.[0]);
</script>
