<template>
    <aside
        class="blog-toc mb-6 text-sm wrap-anywhere lg:sticky lg:top-24 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:flex lg:flex-col lg:self-start"
    >
        <details class="lg:hidden">
            <summary class="cursor-pointer pb-2 text-reading">{{ blog.toc }}</summary>
            <nav class="border-l border-line" :aria-label="blog.toc">
                <a
                    v-for="(item, index) in flatToc"
                    :key="item.id"
                    :href="'#' + item.id"
                    :aria-current="isActiveIndex(index) ? 'location' : undefined"
                    class="-ml-px block border-l-2 py-1.5 pr-3.5 transition-colors duration-200"
                    :class="mobileTocLinkClass(item, index)"
                >
                    {{ item.text }}
                </a>
            </nav>
        </details>
        <div class="hidden lg:flex lg:min-h-0 lg:flex-col">
            <p class="shrink-0 pb-2 text-reading">{{ blog.toc }}</p>
            <div ref="tocScrollRef" class="min-h-0 overflow-y-auto">
                <nav ref="tocNavRef" class="relative border-l border-line" :aria-label="blog.toc">
                    <div
                        aria-hidden="true"
                        class="pointer-events-none absolute top-0 right-0 -left-px z-0 rounded-r-md border-l-2 border-accent bg-accent/[0.08]"
                        :class="{ 'toc-indicator': indicatorAnimated }"
                        :style="indicatorStyle"
                    />
                    <a
                        v-for="(item, index) in flatToc"
                        :key="item.id"
                        :ref="(el) => setTocLinkRef(item.id, el)"
                        :href="'#' + item.id"
                        :aria-current="isActiveIndex(index) ? 'location' : undefined"
                        class="relative z-1 block py-1.5 pr-3.5 transition-colors duration-200"
                        :class="desktopTocLinkClass(item, index)"
                    >
                        {{ item.text }}
                    </a>
                </nav>
            </div>
        </div>
    </aside>
</template>

<script setup lang="ts">
interface FlatTocItem {
    id: string;
    text: string;
    isChild: boolean;
}

const { blog } = useRuntimeConfig().public;
const props = defineProps<{ items: FlatTocItem[]; articleBody?: HTMLElement }>();
const flatToc = toRef(props, "items");
const articleBodyRef = toRef(props, "articleBody");
const activeStart = ref(-1);
const activeEnd = ref(-1);
const tocScrollRef = ref<HTMLElement>();
const tocNavRef = ref<HTMLElement>();
const tocLinkRefs = new Map<string, HTMLAnchorElement>();
const indicator = reactive({ top: 0, height: 0, visible: false });
const indicatorAnimated = ref(false);
let rafId = 0;
let enableAnimRafId = 0;

const indicatorStyle = computed(() => ({
    transform: `translateY(${indicator.top}px)`,
    height: `${indicator.height}px`,
    opacity: indicator.visible ? "1" : "0",
}));

function isActiveIndex(index: number) {
    return activeStart.value !== -1 && index >= activeStart.value && index <= activeEnd.value;
}

function desktopTocLinkClass(item: FlatTocItem, index: number) {
    return [
        item.isChild ? "pl-7 text-xs" : "pl-3.5",
        isActiveIndex(index) ? "text-accent" : "text-muted hover:text-accent",
    ];
}

function mobileTocLinkClass(item: FlatTocItem, index: number) {
    const active = isActiveIndex(index);
    return [
        item.isChild ? "pl-7 text-xs" : "pl-3.5",
        active
            ? [
                  "border-accent bg-accent/[0.08] text-accent",
                  index === activeStart.value ? "rounded-tr-md" : "",
                  index === activeEnd.value ? "rounded-br-md" : "",
              ]
            : "border-transparent text-muted hover:border-muted/50 hover:text-accent",
    ];
}

function setTocLinkRef(id: string, el: Element | ComponentPublicInstance | null) {
    if (el instanceof HTMLAnchorElement) {
        tocLinkRefs.set(id, el);
    } else {
        tocLinkRefs.delete(id);
    }
}

function getHeadingEntries() {
    const entries: { index: number; id: string; el: HTMLElement }[] = [];
    for (let i = 0; i < flatToc.value.length; i++) {
        const item = flatToc.value[i]!;
        const el = document.getElementById(item.id);
        if (el) entries.push({ index: i, id: item.id, el });
    }
    return entries;
}

function updateIndicator() {
    if (activeStart.value === -1 || activeEnd.value === -1) {
        indicator.visible = false;
        indicatorAnimated.value = false;
        return;
    }
    const firstItem = flatToc.value[activeStart.value];
    const lastItem = flatToc.value[activeEnd.value];
    const firstEl = firstItem ? tocLinkRefs.get(firstItem.id) : undefined;
    const lastEl = lastItem ? tocLinkRefs.get(lastItem.id) : undefined;

    if (!firstEl || !lastEl || lastEl.offsetHeight === 0) {
        indicator.visible = false;
        indicatorAnimated.value = false;
        return;
    }

    const wasVisible = indicator.visible;
    indicator.top = firstEl.offsetTop;
    indicator.height = lastEl.offsetTop + lastEl.offsetHeight - firstEl.offsetTop;
    indicator.visible = true;

    if (!wasVisible && !indicatorAnimated.value) {
        if (enableAnimRafId) window.cancelAnimationFrame(enableAnimRafId);
        enableAnimRafId = window.requestAnimationFrame(() => {
            enableAnimRafId = window.requestAnimationFrame(() => {
                enableAnimRafId = 0;
                if (indicator.visible) indicatorAnimated.value = true;
            });
        });
    }
}

function scrollActiveTocIntoView() {
    const container = tocScrollRef.value;
    if (!container || container.scrollHeight <= container.clientHeight) return;
    if (activeStart.value === -1 || activeEnd.value === -1) return;

    const firstItem = flatToc.value[activeStart.value];
    const lastItem = flatToc.value[activeEnd.value];
    const firstEl = firstItem ? tocLinkRefs.get(firstItem.id) : undefined;
    const lastEl = lastItem ? tocLinkRefs.get(lastItem.id) : undefined;
    if (!firstEl || !lastEl || lastEl.offsetHeight === 0) return;

    const padding = 24;
    const rangeTop = firstEl.offsetTop;
    const rangeBottom = lastEl.offsetTop + lastEl.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;

    let targetTop: number | null = null;
    if (rangeBottom - rangeTop > container.clientHeight - padding * 2) {
        if (rangeTop < viewTop + padding || rangeTop > viewBottom - padding) {
            targetTop = rangeTop - padding;
        }
    } else if (rangeTop < viewTop + padding) {
        targetTop = rangeTop - padding;
    } else if (rangeBottom > viewBottom - padding) {
        targetTop = rangeBottom - container.clientHeight + padding;
    }

    if (targetTop !== null) {
        const clamped = Math.max(0, Math.min(targetTop, container.scrollHeight - container.clientHeight));
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        container.scrollTo({ top: clamped, behavior: reducedMotion ? "auto" : "smooth" });
    }
}

function updateActiveHeadings() {
    const entries = getHeadingEntries();
    if (!entries.length) {
        activeStart.value = -1;
        activeEnd.value = -1;
        updateIndicator();
        return;
    }

    const scrollPadding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 96;
    const topBound = scrollPadding + 12;
    const bottomBound = Math.max(topBound + 1, window.innerHeight - 24);
    const articleBottom =
        articleBodyRef.value?.getBoundingClientRect().bottom ?? document.documentElement.getBoundingClientRect().bottom;

    let start = -1;
    let end = -1;

    for (let i = 0; i < entries.length; i++) {
        const entry = entries[i]!;
        const sectionTop = entry.el.getBoundingClientRect().top;
        const sectionBottom = i + 1 < entries.length ? entries[i + 1]!.el.getBoundingClientRect().top : articleBottom;

        if (sectionBottom > topBound && sectionTop < bottomBound) {
            if (start === -1) start = entry.index;
            end = entry.index;
        }
    }

    if (start === -1) {
        const firstTop = entries[0]!.el.getBoundingClientRect().top;
        const fallbackIndex = firstTop >= bottomBound ? entries[0]!.index : entries[entries.length - 1]!.index;
        start = fallbackIndex;
        end = fallbackIndex;
    }

    const changed = start !== activeStart.value || end !== activeEnd.value;
    activeStart.value = start;
    activeEnd.value = end;

    updateIndicator();
    if (changed) {
        scrollActiveTocIntoView();
    }
}

function scheduleUpdate() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateActiveHeadings();
    });
}

watch(flatToc, () => {
    if (import.meta.client) {
        indicatorAnimated.value = false;
        nextTick(updateActiveHeadings);
    }
});

onMounted(() => {
    updateActiveHeadings();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("hashchange", scheduleUpdate);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(scheduleUpdate);
        watch(
            articleBodyRef,
            (body, previous) => {
                if (previous) resizeObserver?.unobserve(previous);
                if (body) resizeObserver?.observe(body);
                scheduleUpdate();
            },
            { immediate: true },
        );
        if (tocNavRef.value) resizeObserver.observe(tocNavRef.value);
    }

    onBeforeUnmount(() => {
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);
        window.removeEventListener("hashchange", scheduleUpdate);
        resizeObserver?.disconnect();
        if (rafId) window.cancelAnimationFrame(rafId);
        if (enableAnimRafId) window.cancelAnimationFrame(enableAnimRafId);
        tocLinkRefs.clear();
    });
});
</script>

<style scoped>
.toc-indicator {
    transition:
        transform 260ms var(--ease-site),
        height 260ms var(--ease-site),
        opacity 200ms ease;
}

@media (min-width: 64rem) {
    .blog-toc {
        max-height: calc(100dvh - var(--bar) - 2rem);
    }
}
</style>
