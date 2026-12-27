<template>
    <div class="guide-page"><Guide /></div>
</template>

<script>
import Guide from "@docs/expressions.md";
import "./guide.css";

// The guide to plot expressions, in a page of its own (#/guide)
export default {
    name: "GuidePage",
    components: { Guide },
    mounted() {
        document.title = "Plot expressions - UAV Log Viewer";
    },
};
</script>

<style scoped>
.guide-page {
    height: 100%;
    padding: 32px 24px;
    overflow: auto;
    background: #fdfeff;
}

.guide-page :deep(.guide) {
    max-width: 860px;
    margin: 0 auto;
    font-size: 15px;
}
</style>
