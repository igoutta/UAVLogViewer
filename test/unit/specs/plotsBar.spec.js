import { createApp } from "vue";
import PlotSetup from "@/features/plot/components/PlotSetup.vue";
import { collapseToggle } from "@/shared/ui/collapseToggle.js";
import { resetLogState, store } from "@/shared/stores/index.js";

let app;
let bar;

beforeEach(() => {
    resetLogState();
    app = createApp(PlotSetup);
    app.directive("collapse-toggle", collapseToggle);
    const root = document.createElement("div");
    app.mount(root);
    bar = root.querySelector(".section-bar");
});

afterEach(() => app.unmount());

test("the help opens and closes the guide, and not the section", () => {
    const help = bar.querySelector(".help");
    const section = bar.querySelector(".section-header");
    expect(section.ariaExpanded).toBe("true");
    help.click();
    expect(store.showGuide).toBe(true);
    help.click();
    expect(store.showGuide).toBe(false);
    expect(section.ariaExpanded).toBe("true");
});
