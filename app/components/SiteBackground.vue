<template>
    <div class="scenery pointer-events-none absolute inset-x-0 top-0 -z-1 h-svh overflow-hidden" aria-hidden="true">
        <picture v-if="landscape || portrait">
            <source v-if="portrait" media="(orientation: portrait)" :srcset="portrait" />
            <img class="block size-full object-cover" :src="landscape || portrait" alt="" fetchpriority="high" />
        </picture>
        <div class="veil"></div>
        <div class="paper"></div>
    </div>
</template>

<script setup lang="ts">
const { background, backgroundLandscape, backgroundPortrait } = useRuntimeConfig().public;

function defaultImage(orientation: "landscape" | "portrait") {
    return background === "/api/getRandomBackground" ? `${background}?orientation=${orientation}` : background;
}

const landscape = backgroundLandscape || defaultImage("landscape");
const portrait = backgroundPortrait || defaultImage("portrait");
</script>

<style scoped>
.scenery {
    background: linear-gradient(150deg, #415773, #1b2232 65%, var(--color-paper));
}
.scenery > * {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transition:
        transform var(--duration) var(--ease-site),
        opacity var(--duration) var(--ease-site);
}
picture {
    transform: translateY(clamp(-7rem, -8%, -2rem));
    mask-image: linear-gradient(#000 90%, transparent);
}
.veil {
    background:
        linear-gradient(#0c1524a8, #0c1421bd 45%, #0b1019ef), linear-gradient(90deg, #09111e77, transparent 78%);
}
.paper {
    --fade: min(11rem, var(--cover-height));
    transform: translateY(calc(var(--cover-height) - var(--fade)));
    background: linear-gradient(
        transparent,
        rgb(20 23 29 / 20%) calc(var(--fade) * 0.28),
        rgb(20 23 29 / 80%) calc(var(--fade) * 0.72),
        var(--color-paper) var(--fade)
    );
}
.is-home .paper {
    transform: translateY(100%);
}
.is-home picture {
    transform: none;
}
@media (orientation: portrait) {
    picture {
        transform: translateY(-10%);
    }
}
</style>
