<script setup>
    import { ref, computed, watch, onMounted } from 'vue'
    import { useRoute, useRouter } from 'vue-router'

    const route = useRoute()
    const router = useRouter()

    // ===== "Серверные" данные (эмуляция API) =====
    const allProducts = ref([])
    function generateAllProducts() {
        const items = []

        for (let i = 1; i <= 150; i++) {
            items.push({
            id: i,
            title: `Товар ${i}`,
            price: 50 + i * 10,
            })
        }
        allProducts.value = items
    }

    const currentPage = ref(1) // номер страницы
    const perPage = 10 // сколько товаров на странице
    const search = ref('') // строка поиска

    const filteredProducts = computed(() => {
        if (!search.value) {
            return allProducts.value
        }
        
        const s = search.value.toLowerCase()
        return allProducts.value.filter((p) =>
            p.title.toLowerCase().includes(s),
        )
    })

        // Всего страниц
    const totalPages = computed(() => {
    return Math.max(1, Math.ceil(filteredProducts.value.length / perPage))
    })

        // Список товаров только текущей страницы
    const paginatedProducts = computed(() => {
        // если фильтр сузил список — не даём странице вылезти за пределы
        if (currentPage.value > totalPages.value) {
            currentPage.value = totalPages.value
        }
        const start = (currentPage.value - 1) * perPage
        return filteredProducts.value.slice(start, start + perPage)
    })

    // Массив номеров страниц: [1, 2, ..., totalPages]
    const pages = computed(() =>
    Array.from({ length: totalPages.value }, (_, i) => i + 1),
    )

    // ===== Восстановление состояния из URL при загрузке =====
    onMounted(() => {
    generateAllProducts()
    const q = route.query
    if (typeof q.page === 'string') {
        const p = parseInt(q.page, 10)
        if (!Number.isNaN(p) && p > 0) {
            currentPage.value = p
        }
    }
    if (typeof q.search === 'string') {
        search.value = q.search
        }
    })

    // ===== Синхронизация с URL =====
    function syncQueryWithState() {
    const query = {
        page: String(currentPage.value),
    }
    if (search.value) {
        query.search = search.value
    }
    router.replace({
        path: '/products',
        query,
    })
    }
    
    // Если меняется страница — обновляем URL
    watch(currentPage, () => {
        syncQueryWithState()
    })

    // Если меняется поиск — сбрасываем страницу и обновляем URL
    watch(search, () => {
        currentPage.value = 1
        syncQueryWithState()
    })

    // ===== Переходы между страницами =====
    function goToPage(n) {
  if (n < 1 || n > totalPages.value) return
  currentPage.value = n
}
    function prevPage() {
        goToPage(currentPage.value - 1)

    }
    function nextPage() {
        goToPage(currentPage.value + 1)
    }

</script>

<template>
    <section>
        <h2>Список товаров</h2>
        <!-- Фильтр по названию -->
        <div style="margin: 16px 0;">
            <label for="search">Поиск по названию:</label>
            <input
            id="search"
            v-model="search"
            type="text"
            placeholder="Например: Товар 10"
            style="margin-left: 8px; padding: 4px 8px;"
            >
        </div>

        <!-- Таблица товаров -->
        <table
        border="1"
        cellspacing="0"
        cellpadding="6"
        style="width: 100%; max-width: 800px;"
        >
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Цена, ₽</th>
                </tr>
            </thead>

            <tbody>
                <tr
                v-for="p in paginatedProducts"
                :key="p.id"
                >
                    <td>{{ p.id }}</td>
                    <td>{{ p.title }}</td>
                    <td>{{ p.price }}</td>
                </tr>
                <tr v-if="paginatedProducts.length === 0">
                    <td colspan="3" style="text-align:center; color: gray;">
                        Ничего не найдено
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- Пагинация -->
        <div
        style="
        margin-top: 16px;
        display:flex;
        gap:8px;
        align-items:center;
        flex-wrap:wrap;
        "
        >
            <button
            :disabled="currentPage === 1"
            @click="prevPage"
            >
            Назад
            </button>

            <button
            v-for="n in pages"
            :key="n"
            :style="{
            padding: '4px 8px',
            border: '1px solid #ccc',
            background: n === currentPage ? '#333' : '#fff',
            color: n === currentPage ? '#fff' : '#000',
            }"
            @click="goToPage(n)"
            >
            {{ n }}
            </button>
            <button
            :disabled="currentPage === totalPages"
            @click="nextPage"
            >
                Вперёд
            </button>
        <span style="margin-left: 8px; color: gray;">
        Страница {{ currentPage }} из {{ totalPages }}
        (всего {{ filteredProducts.length }} товаров после фильтра)
        </span>
        </div>
    </section>
</template>