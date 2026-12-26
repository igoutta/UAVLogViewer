<template>
    <div class="uav-widget__bar">
        <!-- useWidget.js moves the window by it -->
        <div class="uav-widget__title" title="Drag to move">
            <i class="fa-solid" :class="icon" aria-hidden="true"></i>{{ name }}
        </div>
        <button
            type="button"
            class="uav-widget__close"
            aria-label="Close"
            @click="$emit('close')"
        ></button>
    </div>
</template>

<script>
// The bar at the top of a tool window: its icon and name, as in the sidebar, and the close button
export default {
    name: "WidgetBar",
    props: {
        name: { type: String, required: true },
        icon: { type: String, required: true },
    },
    emits: ["close"],
};
</script>
