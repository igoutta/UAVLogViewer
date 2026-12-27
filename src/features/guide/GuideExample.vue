<template>
    <div class="example">
        <code>{{ code }}</code>
        <button
            v-if="fitsLog"
            type="button"
            class="example__plot"
            :aria-pressed="plotted"
            :title="plotted ? 'Remove it from the plot' : 'Plot it'"
            :aria-label="`Plot ${code}`"
            @click="$eventHub.$emit('togglePlot', code)"
        >
            <i class="fa-solid fa-chart-line" aria-hidden="true"></i>
        </button>
    </div>
</template>

<script>
import { store } from "@/shared/stores/index.js";
import {
    findMessages,
    hasField,
} from "@/features/plot/lib/expressionEvaluator.js";

// An expression of the guide, with a button to plot it when the log has what it needs
export default {
    name: "GuideExample",
    props: { code: { type: String, required: true } },
    data() {
        return { state: store };
    },
    computed: {
        fitsLog() {
            const { messageTypes } = this.state;
            return findMessages(this.code).every(
                ([message, field]) =>
                    message in messageTypes &&
                    (field === undefined ||
                        hasField(messageTypes[message], field)),
            );
        },
        plotted() {
            return this.state.expressions.some(
                ({ name }) => name === this.code,
            );
        },
    },
};
</script>
