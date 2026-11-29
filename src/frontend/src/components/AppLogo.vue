<script setup lang="ts">
// The calendar mark from the approved icon pack, copied verbatim.
// The light glyph is used with the app's light theme.
withDefaults(defineProps<{ size?: 'sm' | 'lg' }>(), { size: 'sm' });
</script>

<template>
    <span class="relative inline-block" :class="size === 'lg' ? 'size-12' : 'size-6'">
        <img
            src="/brand/calendar-dark.svg"
            class="app-mark-dark absolute inset-0 size-full"
            alt=""
            aria-hidden="true"
        />
        <img
            src="/brand/calendar-light.svg"
            class="app-mark-light absolute inset-0 hidden size-full"
            alt=""
            aria-hidden="true"
        />
    </span>
</template>
