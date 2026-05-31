import { ref } from 'vue';
export function useInfiniteScroll(fetchFn) {
    const items = ref([]);
    const page = ref(1);
    const loading = ref(false);
    const finished = ref(false);
    async function loadMore() {
        if (loading.value || finished.value) {
            return;
        }
        loading.value = true;
        try {
            const res = await fetchFn(page.value);
            const data = res.data;
            if (data.contents && data.contents.length > 0) {
                items.value.push(...data.contents);
                page.value++;
            } else {
                finished.value = true;
            }
        } finally {
            loading.value = false;
        }
    }
    async function refresh() {
        items.value = [];
        page.value = 1;
        finished.value = false;
        await loadMore();
    }
    return {
        items,
        loading,
        finished,
        loadMore,
        refresh
    };
}
