import { onBeforeUnmount, onMounted, shallowRef } from 'vue';
import Lenis from 'lenis';

/**
 * Smooth-scrolls the viewport with Lenis while the calling component is mounted.
 *
 * Lenis leaves touch scrolling native, honours `prefers-reduced-motion` by itself, and
 * `allowNestedScroll: 'smooth'` gives nested scroll containers (dialogs/sheets, chat, calendar
 * grids) their own smoothed instance instead of leaving them on native wheel scrolling.
 */
export function useSmoothScroll() {
    const lenis = shallowRef<Lenis>();
    let bodyObserver: MutationObserver | undefined;

    onMounted(() => {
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
    });

    onBeforeUnmount(() => {
        bodyObserver?.disconnect();
        lenis.value?.destroy();
        lenis.value = undefined;
    });

    return lenis;
}
