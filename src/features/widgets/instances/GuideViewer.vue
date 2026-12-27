<template>
    <div
        :id="getDivName()"
        class="uav-widget"
        :style="{
            width: width + 'px',
            height: height + 'px',
            top: top + 'px',
            left: left + 'px',
        }"
    >
        <WidgetBar
            name="Plot Guide"
            icon="fa-circle-question"
            @close="close()"
        />
        <span class="uav-widget__resize"></span>
        <div class="go-to">
            <select v-model="section" aria-label="Go to a section">
                <option value="" disabled>Go to...</option>
                <option
                    v-for="{ id, name, inside } in sections"
                    :key="id"
                    :value="id"
                >
                    {{ inside ? "\u2003" : "" }}{{ name }}
                </option>
            </select>
            <a href="./#/guide" target="_blank" title="In a page of its own"
                ><i
                    class="fa-solid fa-arrow-up-right-from-square"
                    aria-hidden="true"
                ></i
                >Open in a tab</a
            >
        </div>
        <div ref="content" class="uav-widget__content">
            <Guide />
        </div>
    </div>
</template>

<script>
import Guide from "@docs/expressions.md";
import "@/features/guide/guide.css";
import { useWidget, widgetProps } from "@/features/widgets/core/useWidget.js";
import WidgetBar from "@/features/widgets/core/WidgetBar.vue";

// The guide to plot expressions, to read while writing them
export default {
    name: "GuideViewer",
    components: { Guide, WidgetBar },
    props: widgetProps,
    emits: ["close"],
    setup(props, { emit }) {
        return useWidget(props, emit, {
            name: "GuideViewer",
            width: 520,
            height: 460,
            left: 200,
            top: 48,
        });
    },
    data() {
        return { section: "", sections: [] };
    },
    watch: {
        section(id) {
            if (id !== "") {
                document.getElementById(id).scrollIntoView();
                // the same section can be chosen again
                this.section = "";
            }
        },
    },
    mounted() {
        this.sections = Array.from(
            this.$refs.content.querySelectorAll("h2, h3"),
            ({ id, textContent, tagName }) => ({
                id,
                name: textContent,
                inside: tagName === "H3",
            }),
        );
    },
};
</script>

<style scoped>
#paneGuideViewer {
    min-width: 320px;
}

.go-to {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 12px;
    border-bottom: 1px solid #d2d6dc;
}

.go-to select {
    flex: 0 1 220px;
    min-width: 0;
}

.go-to a {
    color: #0b5394;
    font-size: 12px;
    white-space: nowrap;
}

.go-to i {
    margin-right: 6px;
}

/* the title is that of the window, and "Go to" is the index */
.uav-widget__content :deep(h1),
.uav-widget__content :deep(h1 + p + ul) {
    display: none;
}
</style>
