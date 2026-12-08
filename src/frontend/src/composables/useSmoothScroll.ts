import { onBeforeUnmount, onMounted, shallowRef } from 'vue';
import Lenis from 'lenis';

/**
 * Smooth-scrolls the viewport with Lenis while the calling component is mounted.
 *
 * Lenis leaves touch scrolling native, honours `prefers-reduced-motion` by itself, and
 * `allowNestedScroll` keeps nested scroll containers (dialogs, chat, calendar grids) working
 * with the wheel.
 */
export function useSmoothScroll() {
    const lenis = shallowRef<Lenis>();

    onMounted(() => {
        lenis.value = new Lenis({ autoRaf: true, allowNestedScroll: true });
    });

    onBeforeUnmount(() => {
        lenis.value?.destroy();
        lenis.value = undefined;
    });

    return lenis;
}
