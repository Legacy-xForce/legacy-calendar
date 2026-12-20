import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import Lenis from 'lenis';
import { usePreferencesStore } from '../stores/preferences';

/**
 * Smooth-scrolls the viewport with Lenis while the calling component is mounted and the
 * `smoothScroll` preference is on; switching it off restores native scrolling immediately.
 *
 * Lenis leaves touch scrolling native, honours `prefers-reduced-motion` by itself, and
 * `allowNestedScroll: 'smooth'` gives nested scroll containers (dialogs/sheets, chat, calendar
 * grids) their own smoothed instance instead of leaving them on native wheel scrolling.
 */
export function useSmoothScroll() {
    const preferences = usePreferencesStore();
    const lenis = shallowRef<Lenis>();
    let bodyObserver: MutationObserver | undefined;

    const start = () => {
        if (lenis.value) return;
        const instance = new Lenis({ autoRaf: true, allowNestedScroll: 'smooth' });
        lenis.value = instance;

        // PrimeVue locks the body while a modal is open, but Lenis ignores that lock and would
        // keep scrolling the page behind the mask. Mirror the lock; nested scrollers still work.
        const syncModalLock = () => {
            if (document.body.classList.contains('p-overflow-hidden')) instance.lock();
            else instance.unlock();
        };

        bodyObserver = new MutationObserver(syncModalLock);
        bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        syncModalLock();
    };

    const stop = () => {
        bodyObserver?.disconnect();
        bodyObserver = undefined;
        lenis.value?.destroy();
        lenis.value = undefined;
    };

    onMounted(() => {
        watch(
            () => preferences.smoothScroll,
            (enabled) => (enabled ? start() : stop()),
            { immediate: true }
        );
    });

    onBeforeUnmount(stop);

    return lenis;
}
