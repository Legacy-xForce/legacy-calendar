<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

type AppId = 'calendar' | 'tracker' | 'auth';

const props = defineProps<{ current: AppId }>();

const apps: { id: AppId; name: string; url: string }[] = [
    { id: 'calendar', name: 'Legacy Calendar', url: 'https://calendar.legacy-group.tech' },
    { id: 'tracker', name: 'Legacy Tracker', url: 'https://tracker.legacy-group.tech' },
    { id: 'auth', name: 'Legacy Auth', url: 'https://auth.legacy-group.tech' }
];

const repositories: { id: AppId; name: string; url: string }[] = [
    { id: 'calendar', name: 'Legacy Calendar', url: 'https://github.com/Legacy-xForce/legacy-calendar' },
    { id: 'tracker', name: 'Legacy Tracker', url: 'https://github.com/Legacy-xForce/legacytracker' },
    { id: 'auth', name: 'Legacy Auth', url: 'https://github.com/Legacy-xForce/legacy-auth' }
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
                aria-label="Legacy apps"
                class="border-line bg-overlay absolute top-[calc(100%+0.5rem)] right-0 z-50 w-64 origin-top-right rounded-2xl border p-1.5 shadow-(--shadow-overlay)"
            >
                <p class="text-subtle text-meta px-2.5 pt-1.5 pb-1">Apps</p>
                <a
                    v-for="app in appLinks"
                    :key="app.id"
                    role="menuitem"
                    :href="app.url"
                    :aria-current="app.id === current ? 'page' : undefined"
                    class="pressable text-body flex h-10 items-center gap-3 rounded-[10px] px-2.5 no-underline"
                    :class="
                        app.id === current ? 'bg-surface-850 text-fg' : 'text-muted hover:bg-surface-900 hover:text-fg'
                    "
                >
                    <span
                        class="size-2 shrink-0 rounded-full"
                        :class="app.id === current ? 'bg-accent' : 'bg-surface-500'"
                        aria-hidden="true"
                    ></span>
                    <span class="flex-1">{{ app.name }}</span>
                    <span v-if="app.id === current" class="text-meta text-subtle">Current</span>
                </a>

                <div class="border-line mx-1 my-1.5 h-px" />
                <p class="text-subtle text-meta px-2.5 pb-1">Source on GitHub</p>
                <a
                    v-for="repo in repositories"
                    :key="repo.id"
                    role="menuitem"
                    :href="repo.url"
                    :aria-label="`${repo.name} source on GitHub`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="pressable text-body text-muted hover:bg-surface-900 hover:text-fg flex h-10 items-center gap-3 rounded-[10px] px-2.5 no-underline"
                >
                    <i class="pi pi-github text-sm!" aria-hidden="true"></i>
                    <span class="flex-1">{{ repo.name }}</span>
                    <i class="pi pi-external-link text-subtle text-xs!" aria-hidden="true"></i>
                </a>
            </div>
        </Transition>
    </div>
</template>
