<template>
    <div class="table-wrap">
        <table v-bind="$attrs">
            <slot />
        </table>
    </div>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false });
</script>
