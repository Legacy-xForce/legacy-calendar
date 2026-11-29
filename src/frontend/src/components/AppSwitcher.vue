<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

type AppId = 'calendar' | 'tracker' | 'auth';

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
    }
];

// The app we are in stays on the current origin, so local builds don't jump to production.
const appLinks = computed(() =>
    apps.map((app) => ({ ...app, url: app.id === props.current ? window.location.origin : app.url }))
);
const repository = computed(() => apps.find((app) => app.id === props.current)?.repo ?? '');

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
                class="border-line bg-overlay absolute top-[calc(100%+0.5rem)] right-0 z-50 w-72 origin-top-right rounded-2xl border p-4 shadow-(--shadow-overlay)"
            >
                <p class="display-text text-title m-0 mb-3 px-1">Legacy <span class="text-muted">Apps</span></p>
                <div class="grid grid-cols-3 gap-1">
                    <a
                        v-for="app in appLinks"
                        :key="app.id"
                        role="menuitem"
                        :href="app.url"
                        :aria-current="app.id === current ? 'page' : undefined"
                        class="pressable flex flex-col items-center gap-2 rounded-xl p-2 no-underline"
                        :class="app.id === current ? 'bg-surface-850' : 'hover:bg-surface-900'"
                    >
                        <span class="relative block size-12">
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
                        </span>
                        <span class="text-body text-fg text-center leading-tight">{{ app.name }}</span>
                    </a>
                </div>
                <div class="border-line mx-1 mt-3 mb-1 h-px" />
                <div class="flex justify-center">
                    <a
                        :href="repository"
                        :aria-label="`${apps.find((app) => app.id === current)?.name} source on GitHub`"
                        title="View source on GitHub"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="pressable text-muted hover:bg-surface-900 hover:text-fg flex size-9 items-center justify-center rounded-full"
                    >
                        <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true">
                            <path
                                d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.01-.02-1.98-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.68 5.39-5.24 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"
                            />
                        </svg>
                    </a>
                </div>
            </div>
        </Transition>
    </div>
</template>
