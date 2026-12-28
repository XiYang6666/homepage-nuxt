<template>
    <div
        v-if="options.length"
        ref="containerRef"
        class="relative compact:w-full compact:shrink-0"
        @keydown.esc="onEscape"
        @focusout="onFocusOut"
    >
        <button
            ref="triggerRef"
            type="button"
            class="flex min-h-11 cursor-pointer items-center gap-1 rounded-lg transition-colors duration-200 hover:text-ink compact:w-full compact:justify-center compact:gap-0.5 compact:px-3 compact:text-sm compact:hover:text-ink"
            :class="open ? 'text-ink compact:text-ink' : 'text-muted compact:text-muted/85'"
            aria-haspopup="menu"
            :aria-expanded="open"
            :aria-controls="menuId"
            :aria-label="currentLine ? `${labels.line}: ${currentLine.name}` : labels.line"
            :title="currentLine ? `${labels.line}: ${currentLine.name}` : labels.line"
            @click="toggle"
            @keydown.down.prevent="openAndFocus(0)"
            @keydown.up.prevent="openAndFocus(-1)"
        >
            <span class="inline-flex shrink-0 items-center gap-1.5">
                <Icon
                    name="material-symbols:language"
                    class="shrink-0 text-base opacity-80 compact:hidden"
                    aria-hidden="true"
                />
                <span>{{ labels.line }}</span>
            </span>
            <Icon
                name="material-symbols:keyboard-arrow-down"
                class="shrink-0 text-base transition-transform duration-200 ease-site compact:text-sm"
                :class="open ? 'rotate-180 opacity-100' : 'opacity-75 compact:opacity-60'"
                aria-hidden="true"
            />
        </button>

        <Transition name="line-menu">
            <ul
                v-if="open"
                :id="menuId"
                role="menu"
                :aria-label="labels.line"
                class="absolute top-full right-0 z-20 mt-1 flex min-w-52 max-w-80 flex-col gap-0.5 rounded-xl border border-line bg-paper/95 p-1.5 shadow-2xl shadow-black/50 backdrop-blur-md compact:static compact:mx-auto compact:mt-1 compact:w-full compact:min-w-0 compact:max-w-64 compact:rounded-none compact:border-x-0 compact:border-t compact:border-b-0 compact:border-line/60 compact:bg-transparent compact:px-0 compact:pt-1.5 compact:pb-0 compact:shadow-none compact:backdrop-blur-none"
            >
                <li v-for="(option, index) in options" :key="option.name" role="none">
                    <a
                        :ref="(el) => setItemRef(el, index)"
                        :href="makeLineUrl(option.origin)"
                        role="menuitemradio"
                        :aria-checked="option.current"
                        :aria-current="option.current ? 'page' : undefined"
                        class="group flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150 compact:min-h-11"
                        :class="
                            option.current
                                ? 'bg-accent/10 text-accent compact:bg-transparent'
                                : 'text-slate-200 hover:bg-sky-100/10 hover:text-white focus-visible:bg-sky-100/10 focus-visible:text-white compact:text-muted compact:hover:bg-white/[0.04] compact:hover:text-ink compact:focus-visible:bg-white/[0.04] compact:focus-visible:text-ink'
                        "
                        @click="onSelect(option, $event)"
                        @keydown.down.prevent="focusItem(index + 1)"
                        @keydown.up.prevent="focusItem(index - 1)"
                        @keydown.home.prevent="focusItem(0)"
                        @keydown.end.prevent="focusItem(options.length - 1)"
                    >
                        <span class="min-w-0">
                            <span class="block truncate text-sm leading-snug font-medium compact:font-normal">{{
                                option.name
                            }}</span>
                            <span
                                class="block truncate text-xs leading-snug"
                                :class="
                                    option.current
                                        ? 'text-accent/75 compact:text-accent/70'
                                        : 'text-muted compact:text-muted/70'
                                "
                            >
                                {{ option.host }}
                            </span>
                        </span>
                        <Icon
                            v-if="option.current"
                            name="material-symbols:check-rounded"
                            class="shrink-0 text-lg text-accent compact:text-base"
                            aria-hidden="true"
                        />
                        <Icon
                            v-else
                            name="material-symbols:arrow-outward"
                            class="shrink-0 text-base text-muted opacity-0 transition duration-150 ease-site group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 compact:hidden"
                            aria-hidden="true"
                        />
                    </a>
                </li>
            </ul>
        </Transition>
    </div>
</template>

<script setup lang="ts">
interface LineOption {
    name: string;
    origin: string;
    host: string;
    current: boolean;
}

const props = defineProps<{ lines: Record<string, string>; navOpen?: boolean }>();
const { labels } = useRuntimeConfig().public;
const route = useRoute();
const requestUrl = useRequestURL();
const menuId = useId();

const open = ref(false);
const containerRef = ref<HTMLElement>();
const triggerRef = ref<HTMLButtonElement>();
const itemRefs = ref<(HTMLAnchorElement | null)[]>([]);

const currentHost = computed(() => requestUrl.host.toLowerCase());

const options = computed<LineOption[]>(() => {
    const result: LineOption[] = [];
    for (const [name, rawUrl] of Object.entries(props.lines)) {
        try {
            const parsed = new URL(rawUrl);
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") continue;
            result.push({
                name,
                origin: parsed.origin,
                host: parsed.host,
                current: parsed.host.toLowerCase() === currentHost.value,
            });
        } catch {
            // 忽略非法 URL
        }
    }
    return result;
});

const currentLine = computed(() => options.value.find((item) => item.current));

function makeLineUrl(origin: string) {
    return new URL(route.fullPath, origin).href;
}

function setItemRef(el: Element | ComponentPublicInstance | null, index: number) {
    itemRefs.value[index] = el instanceof HTMLAnchorElement ? el : null;
}

function toggle() {
    open.value = !open.value;
}

function close(restoreFocus = false) {
    if (!open.value) return;
    open.value = false;
    if (restoreFocus) triggerRef.value?.focus();
}

function focusItem(index: number) {
    const count = options.value.length;
    if (!count) return;
    const normalized = ((index % count) + count) % count;
    itemRefs.value[normalized]?.focus();
}

async function openAndFocus(index: number) {
    if (!open.value) {
        open.value = true;
        await nextTick();
    }
    focusItem(index);
}

function onSelect(option: LineOption, event: MouseEvent) {
    const isPlainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (!isPlainClick) {
        close();
        return;
    }
    if (option.current) {
        event.preventDefault();
        close();
        return;
    }
    const target = new URL(option.origin);
    target.pathname = location.pathname;
    target.search = location.search;
    target.hash = location.hash;
    (event.currentTarget as HTMLAnchorElement).href = target.href;
    close();
}

function onEscape(event: KeyboardEvent) {
    if (!open.value) return;
    event.stopPropagation();
    close(true);
}

function onFocusOut(event: FocusEvent) {
    if (!open.value) return;
    const next = event.relatedTarget as Node | null;
    if (next && !containerRef.value?.contains(next)) {
        close();
    }
}

function onPointerDown(event: PointerEvent) {
    if (!open.value) return;
    if (!containerRef.value?.contains(event.target as Node)) {
        close();
    }
}

watch(
    () => props.navOpen,
    (value, oldValue) => {
        if (oldValue && !value) close();
    },
);

watch(
    () => route.fullPath,
    () => close(),
);

watch(open, (value) => {
    if (!value) itemRefs.value = [];
});

onMounted(() => document.addEventListener("pointerdown", onPointerDown));
onUnmounted(() => document.removeEventListener("pointerdown", onPointerDown));
</script>

<style scoped>
.line-menu-enter-active {
    transition:
        opacity 160ms ease,
        transform 180ms var(--ease-site);
}
.line-menu-leave-active {
    transition:
        opacity 110ms ease,
        transform 120ms ease;
}
.line-menu-enter-from,
.line-menu-leave-to {
    opacity: 0;
    transform: translateY(-6px) scale(0.98);
}
</style>
