<template>
    <div>
        <PageHeading :title="friendsPage.title" :subtitle="friendsPage.subtitle" />
        <div class="reading">
            <ul v-if="friendList.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <li v-for="(friend, index) in friendList" :key="`${index}:${friend.url}`">
                    <a
                        class="group flex h-full items-center gap-3 rounded-xl border border-line bg-paper/40 px-4 py-3.5 wrap-anywhere transition-colors duration-200 hover:border-accent/50"
                        :href="friend.url"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <span
                            class="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-slate-700/60 text-base font-medium text-ink select-none transition-colors duration-200 group-hover:border-accent/40 group-hover:text-accent"
                            aria-hidden="true"
                        >
                            <img
                                v-if="hasAvatar(friend, index)"
                                :ref="(el) => setAvatarRef(el, friend, index)"
                                class="size-full object-cover"
                                :src="friend.avatar?.trim()"
                                alt=""
                                loading="lazy"
                                @error="markAvatarFailed(friend, index)"
                            />
                            <template v-else>{{ getAvatarFallback(friend) }}</template>
                        </span>
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center justify-between gap-2">
                                <span
                                    class="truncate text-base leading-snug text-ink transition-colors duration-200 group-hover:text-accent"
                                >
                                    {{ friend.name }}
                                </span>
                                <Icon
                                    name="material-symbols:arrow-outward"
                                    class="shrink-0 text-base text-muted transition-transform duration-200 ease-site group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                                    aria-hidden="true"
                                />
                            </div>
                            <p
                                v-if="getFriendSubtitle(friend)"
                                :title="getFriendSubtitle(friend)"
                                class="mt-0.5 truncate text-xs text-muted"
                            >
                                {{ getFriendSubtitle(friend) }}
                            </p>
                        </div>
                    </a>
                </li>
            </ul>
            <p v-else class="empty">{{ friendsPage.empty }}</p>
            <a
                v-if="linkExchange.showButton && linkExchange.url"
                class="mx-auto my-8 flex w-fit items-center gap-2.5 rounded-full border border-line bg-paper/40 px-5 py-2 text-sm transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                :href="linkExchange.url"
                target="_blank"
                rel="noopener noreferrer"
            >
                <Icon name="material-symbols:add" class="text-base" aria-hidden="true" /> {{ linkExchange.label }}
            </a>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { ComponentPublicInstance } from "vue";
import type { FriendItem } from "~~/shared/types/friendItem";

const { friends, friendsPage, linkExchange } = useRuntimeConfig().public;
const friendList = Array.isArray(friends) ? friends : [];
useSeoMeta({ title: friendsPage.title });

const failedAvatars = ref<Record<string, boolean>>({});
const avatarElements = new Map<string, HTMLImageElement>();

function avatarKey(friend: FriendItem, index: number): string {
    return `${index}:${friend.url}:${friend.avatar?.trim() ?? ""}`;
}

function hasAvatar(friend: FriendItem, index: number): boolean {
    return Boolean(friend.avatar?.trim()) && !failedAvatars.value[avatarKey(friend, index)];
}

function markAvatarFailed(friend: FriendItem, index: number): void {
    failedAvatars.value[avatarKey(friend, index)] = true;
}

function setAvatarRef(el: Element | ComponentPublicInstance | null, friend: FriendItem, index: number): void {
    const key = avatarKey(friend, index);
    if (el instanceof HTMLImageElement) {
        avatarElements.set(key, el);
    } else {
        avatarElements.delete(key);
    }
}

function formatHost(url: string): string {
    try {
        return new URL(url).host;
    } catch {
        return "";
    }
}

function getFriendSubtitle(friend: FriendItem): string {
    return friend.description?.trim() || friend.url.trim();
}

function getAvatarFallback(friend: FriendItem): string {
    const name = friend.name.trim();
    if (name) {
        const match = name.match(/[\p{L}\p{N}]/u);
        if (match) return match[0].toUpperCase();
        const [first] = Array.from(name);
        if (first) return first.toUpperCase();
    }
    const host = formatHost(friend.url).replace(/^www\./i, "");
    const hostMatch = host.match(/[\p{L}\p{N}]/u);
    if (hostMatch) return hostMatch[0].toUpperCase();
    return "?";
}

onMounted(() => {
    for (const [key, img] of avatarElements) {
        if (img.complete && img.naturalWidth === 0) {
            failedAvatars.value[key] = true;
        }
    }
});
</script>
