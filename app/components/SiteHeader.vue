<template>
    <header
        class="sticky top-0 z-5 transition-colors duration-200"
        :class="{ 'bg-paper/96': scrolled || expanded }"
        @keydown.esc="closeMenu"
    >
        <div class="shell flex min-h-(--bar) items-center justify-between gap-4">
            <NuxtLink
                to="/"
                class="flex min-w-0 items-center gap-3 text-lg font-light compact:gap-2 compact:text-base"
                :aria-label="site.labels.home"
                @click="expanded = false"
            >
                <span
                    v-if="site.avatar"
                    class="grid aspect-square w-9 flex-none place-items-center overflow-hidden rounded-full border border-white/80 bg-slate-700 compact:w-8"
                >
                    <img
                        class="size-full object-cover"
                        v-if="!avatarFailed"
                        :src="site.avatar"
                        alt=""
                        @error="avatarFailed = true"
                    />
                    <template v-else>{{ site.ownerName.slice(0, 1) }}</template>
                </span>
                <span class="truncate">{{ site.ownerName }}</span>
            </NuxtLink>
            <button
                v-if="site.blog.showSearch"
                type="button"
                class="order-last grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-2xl text-slate-200 hover:text-ink compact:order-none compact:ml-auto"
                :aria-label="searchTitle"
                :title="searchTitle + ' (Ctrl K / ⌘ K)'"
                aria-haspopup="dialog"
                @click="
                    expanded = false;
                    emit('search');
                "
            >
                <Icon name="material-symbols:search" aria-hidden="true" />
            </button>
            <button
                v-if="items.length"
                ref="toggle"
                type="button"
                class="hidden size-11 cursor-pointer place-items-center rounded-lg text-2xl text-slate-200 transition-colors duration-200 hover:text-ink compact:grid"
                :aria-label="site.labels.menu"
                :aria-expanded="expanded"
                aria-controls="site-navigation"
                @click="expanded = !expanded"
            >
                <Icon :name="expanded ? 'material-symbols:close' : 'material-symbols:menu'" aria-hidden="true" />
            </button>
            <nav
                v-if="items.length"
                id="site-navigation"
                :aria-label="site.labels.navigation"
                class="site-nav flex flex-wrap items-center justify-end gap-x-7 gap-y-1 text-nav compact:absolute compact:inset-x-0 compact:top-full compact:flex-col compact:flex-nowrap compact:justify-start compact:overflow-auto compact:bg-paper compact:p-4 compact:shadow-xl"
                :class="{ 'compact:hidden': !expanded, 'ml-auto compact:ml-0': site.blog.showSearch }"
            >
                <template v-for="(item, index) in items" :key="index">
                    <NuxtLink
                        v-if="'link' in item"
                        :to="item.link"
                        :target="item.target"
                        :external="item.external"
                        class="relative grid min-h-11 place-items-center rounded-lg transition-colors duration-200 hover:text-ink after:absolute after:bottom-1 after:h-px after:w-5 after:bg-current after:transition-transform after:duration-300 after:ease-site hover:after:scale-x-100 compact:w-full compact:shrink-0"
                        :class="active(item) ? 'text-ink' : 'text-slate-200 after:scale-x-0'"
                        @click="expanded = false"
                    >
                        {{ item.name }}
                    </NuxtLink>
                    <LineSelector v-else :lines="item.lines" :nav-open="expanded" />
                </template>
            </nav>
        </div>
    </header>
</template>

<script setup lang="ts">
import type { LinkNavItem } from "~~/shared/types/navItem";

const emit = defineEmits<{ search: [] }>();
const site = useRuntimeConfig().public;
const searchTitle = site.blog.search.title;
const route = useRoute();
const expanded = ref(false);
const scrolled = ref(false);
const avatarFailed = ref(false);
const toggle = ref<HTMLButtonElement>();
const links = Array.isArray(site.links) ? site.links : [];
const navigation = Array.isArray(site.navigation) ? site.navigation : [];
const legacy = links.find((item) => "lines" in item);
const items = navigation
    .map((item) => ("lines" in item && !Object.keys(item.lines).length && legacy ? legacy : item))
    .filter((item) => "link" in item || Object.keys(item.lines).length);

function active(item: LinkNavItem) {
    if (item.external || item.target || !item.link.startsWith("/")) return false;
    const path = item.link.replace(/\/$/, "") || "/";
    return route.path === path || (path !== "/" && route.path.startsWith(path + "/"));
}
function closeMenu() {
    if (!expanded.value) return;
    expanded.value = false;
    toggle.value?.focus();
}
function onScroll() {
    scrolled.value = window.scrollY > 24;
}
watch(
    () => route.fullPath,
    () => {
        expanded.value = false;
    },
);
onMounted(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
});
onUnmounted(() => window.removeEventListener("scroll", onScroll));
</script>

<style scoped>
@media (max-width: 44rem) {
    .site-nav {
        max-height: calc(100dvh - var(--bar));
    }
}
</style>
