<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

type AppId = 'calendar' | 'tracker' | 'auth' | 'casino';

const props = defineProps<{ current: AppId }>();

const apps: { id: AppId; name: string; url: string; repo: string }[] = [
    {
        id: 'calendar',
        name: 'Calendar',
        url: 'https://calendar.legacy-group.tech',
        repo: 'https://github.com/Legacy-xForce/legacy-calendar'
    },
    {
        id: 'tracker',
        name: 'Tracker',
        url: 'https://tracker.legacy-group.tech',
        repo: 'https://github.com/Legacy-xForce/legacytracker'
    },
    {
        id: 'auth',
        name: 'Auth',
        url: 'https://auth.legacy-group.tech',
        repo: 'https://github.com/Legacy-xForce/legacy-auth'
    },
    {
        id: 'casino',
        name: 'Casino',
        url: 'https://casino.legacy-group.tech',
        repo: 'https://github.com/Legacy-xForce/legacy-casino'
    }
];

// The app we are in stays on the current origin, so local builds don't jump to production.
const appLinks = computed(() =>
    apps.map((app) => ({ ...app, url: app.id === props.current ? window.location.origin : app.url }))
);

const open = ref(false);
const root = ref<HTMLElement | null>(null);

function onPointerDown(event: PointerEvent) {
    if (open.value && root.value && !root.value.contains(event.target as Node)) open.value = false;
}

function onKeyDown(event: KeyboardEvent) {
    if (!open.value) return;
    if (event.key === 'Escape') {
        open.value = false;
        root.value?.querySelector<HTMLElement>('button')?.focus();
    } else if (event.key === 'Tab') {
        open.value = false;
    }
}

onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
});
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
    <div ref="root" class="relative">
        <button
            type="button"
            class="pressable text-muted hover:bg-surface-900 hover:text-fg flex size-9 items-center justify-center rounded-full"
            aria-label="Legacy apps"
            aria-haspopup="menu"
            :aria-expanded="open"
            @click="open = !open"
        >
            <svg viewBox="0 0 18 18" class="size-4" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="3" r="1.5" />
                <circle cx="9" cy="3" r="1.5" />
                <circle cx="15" cy="3" r="1.5" />
                <circle cx="3" cy="9" r="1.5" />
                <circle cx="9" cy="9" r="1.5" />
                <circle cx="15" cy="9" r="1.5" />
                <circle cx="3" cy="15" r="1.5" />
                <circle cx="9" cy="15" r="1.5" />
                <circle cx="15" cy="15" r="1.5" />
            </svg>
        </button>

        <Transition name="pop">
            <div
                v-if="open"
                role="menu"
                aria-label="Legacy Apps"
                class="border-line bg-overlay absolute top-[calc(100%+0.5rem)] right-0 z-50 w-80 origin-top-right rounded-2xl border p-4 shadow-(--shadow-overlay)"
            >
                <p class="display-text text-title m-0 mb-3 px-1">Legacy <span class="text-muted">Apps</span></p>
                <div class="grid grid-cols-4 gap-1">
                    <div
                        v-for="app in appLinks"
                        :key="app.id"
                        class="relative flex flex-col items-center gap-2 rounded-xl p-2"
                        :class="app.id === current ? 'bg-surface-850' : 'hover:bg-surface-900'"
                    >
                        <a
                            role="menuitem"
                            :href="app.url"
                            :aria-current="app.id === current ? 'page' : undefined"
                            class="pressable flex flex-col items-center gap-2 no-underline"
                        >
                            <span class="relative block size-12">
                                <img
                                    v-if="app.id === 'casino'"
                                    src="/brand/casino.svg"
                                    class="absolute inset-0 size-full"
                                    alt=""
                                    aria-hidden="true"
                                />
                                <template v-else>
                                    <img
                                        :src="`/brand/${app.id}-dark.svg`"
                                        class="app-mark-dark absolute inset-0 size-full"
                                        alt=""
                                        aria-hidden="true"
                                    />
                                    <img
                                        :src="`/brand/${app.id}-light.svg`"
                                        class="app-mark-light absolute inset-0 hidden size-full"
                                        alt=""
                                        aria-hidden="true"
                                    />
                                </template>
                            </span>
                            <span class="text-body text-fg text-center leading-tight">{{ app.name }}</span>
                        </a>
                        <a
                            :href="app.repo"
                            :aria-label="`${app.name} source on GitHub`"
                            title="View source on GitHub"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="pressable text-muted hover:text-fg bg-overlay absolute right-1 bottom-6 flex size-5 items-center justify-center rounded-full"
                        >
                            <i class="pi pi-github text-xs!"></i>
                        </a>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>
