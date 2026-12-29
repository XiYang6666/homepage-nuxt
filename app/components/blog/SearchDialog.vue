<template>
    <dialog
        ref="modal"
        :aria-label="labels.title"
        class="fixed inset-0 mx-auto mt-[12dvh] max-h-none w-[min(42rem,94vw)] max-w-none overflow-hidden rounded-2xl border border-line bg-paper text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm compact:mt-[max(2dvh,env(safe-area-inset-top))]"
        @click.self="modal?.close()"
    >
        <div
            class="flex max-h-[76dvh] flex-col compact:h-[calc(var(--search-height,100dvh)-4dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] compact:max-h-none"
        >
            <div class="flex items-center gap-3 border-b border-line px-4 py-3">
                <Icon name="material-symbols:search" class="text-2xl text-muted" />
                <input
                    ref="input"
                    v-model="query"
                    autofocus
                    autocomplete="off"
                    enterkeyhint="search"
                    :spellcheck="false"
                    maxlength="160"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded="true"
                    aria-controls="search-list"
                    :aria-activedescendant="results.length ? 'result-' + active : undefined"
                    :aria-label="labels.title"
                    :placeholder="labels.title"
                    class="min-w-0 flex-1 outline-none focus-visible:outline-none"
                    @keydown="navigate"
                />
                <button
                    type="button"
                    class="grid size-9 cursor-pointer place-items-center rounded-lg text-xl text-muted hover:bg-line"
                    :aria-label="labels.close"
                    @click="modal?.close()"
                >
                    <Icon name="material-symbols:close" />
                </button>
            </div>
            <button v-if="status === 'error'" class="cursor-pointer p-8 text-accent" @click="execute()">
                {{ labels.retry }}
            </button>
            <p v-else role="status" class="px-5 py-3 text-sm text-muted">
                {{ resultLabel }}
            </p>
            <div
                ref="list"
                id="search-list"
                role="listbox"
                :aria-label="labels.title"
                class="overflow-y-auto overscroll-contain px-2 pb-2"
            >
                <NuxtLink
                    v-for="({ post, heading, hash, snippet }, i) in results"
                    :id="'result-' + i"
                    :key="post.path"
                    no-prefetch
                    role="option"
                    tabindex="-1"
                    :aria-selected="active === i"
                    :to="{ path: post.path, hash }"
                    class="block rounded-xl px-3 py-3 wrap-anywhere"
                    :class="active === i ? 'bg-accent/10' : ''"
                    @mousemove="active = i"
                    @click="modal?.close()"
                >
                    <div class="font-medium">
                        <Highlight :text="post.title" />
                        <span v-if="heading" class="text-sm text-muted"> › <Highlight :text="heading" /></span>
                    </div>
                    <p v-if="snippet" class="mt-1 line-clamp-2 text-sm text-reading"><Highlight :text="snippet" /></p>
                    <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <time :datetime="post.published">{{ formatPostDate(post.published, lang) }}</time>
                        <span v-if="post.category" class="rounded-full border border-line px-2 py-0.5">
                            <Highlight :text="post.category" />
                        </span>
                        <span v-for="tag in post.tags" :key="tag">#<Highlight :text="tag" /></span>
                    </div>
                </NuxtLink>
            </div>
            <div class="flex justify-end gap-5 border-t border-line px-5 py-3 text-xs text-muted compact:hidden">
                <span><kbd>↑ ↓</kbd> {{ labels.select }}</span>
                <span><kbd>Enter</kbd> {{ labels.open }}</span>
                <span><kbd>Esc</kbd> {{ labels.close }}</span>
            </div>
        </div>
    </dialog>
</template>

<script setup lang="ts">
const { blog, lang } = useRuntimeConfig().public;
const labels = blog.search;
const modal = useTemplateRef("modal");
const input = useTemplateRef("input");
const list = useTemplateRef("list");
const query = ref("");
const active = ref(0);
const { data, status, execute } = useFetch("/api/blog/search-index", { immediate: false, server: false, deep: false });
const results = computed(() => searchPosts(data.value ?? [], query.value));
const resultLabel = computed(() => {
    if (status.value === "pending") return labels.loading;
    if (!query.value.trim()) return results.value.length ? labels.recent : blog.empty;
    return results.value.length ? formatCount(labels.count, results.value.length) : labels.empty;
});
const pattern = computed(() => highlightPattern(query.value));
const Highlight = ({ text }: { text: string }) =>
    pattern.value
        ? text
              .split(pattern.value)
              .map((part, i) => (i % 2 ? h("mark", { class: "bg-transparent font-semibold text-accent" }, part) : part))
        : text;

function fitViewport() {
    if (modal.value?.open && window.visualViewport) {
        modal.value.style.setProperty("--search-height", window.visualViewport.height + "px");
    }
}

function open() {
    if (!modal.value?.open) {
        query.value = "";
        active.value = 0;
        modal.value?.showModal();
        fitViewport();
        if (!data.value && status.value !== "pending") void execute();
        if (list.value) list.value.scrollTop = 0;
    }
    input.value?.focus();
}
defineExpose({ open });
watch(query, () => {
    active.value = 0;
    if (list.value) list.value.scrollTop = 0;
});
const route = useRoute();
watch(
    () => route.fullPath,
    () => modal.value?.close(),
);
function navigate(event: KeyboardEvent) {
    if (event.isComposing || event.keyCode === 229 || !results.value.length) return;
    if (event.key === "Enter") {
        event.preventDefault();
        list.value?.querySelectorAll("a")[active.value]?.click();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const count = results.value.length;
        active.value = (active.value + count + (event.key === "ArrowDown" ? 1 : -1)) % count;
        list.value?.children[active.value]?.scrollIntoView({ block: "nearest" });
    }
}
function shortcut(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.altKey) return;
    const target = event.target;
    const editing =
        target instanceof HTMLElement && (target.isContentEditable || target.matches("input,textarea,select"));
    if (
        (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) ||
        (event.key === "/" && !editing && !event.ctrlKey && !event.metaKey)
    ) {
        event.preventDefault();
        open();
    }
}
onMounted(() => {
    window.addEventListener("keydown", shortcut);
    window.visualViewport?.addEventListener("resize", fitViewport);
});
onUnmounted(() => {
    window.removeEventListener("keydown", shortcut);
    window.visualViewport?.removeEventListener("resize", fitViewport);
});
</script>
<style scoped>
:global(html:has(dialog[open])) {
    overflow: hidden;
}
</style>
