import { createApp, nextTick } from "vue";
import PlotSetup from "@/features/plot/components/PlotSetup.vue";
import { collapseToggle } from "@/shared/ui/collapseToggle.js";
import {
    clearExpressions,
    resetLogState,
    store,
} from "@/shared/stores/index.js";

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

test("Undo takes the place of the count, with what was removed", async () => {
    const plot = { name: "ATT.Roll", axis: 0, color: "#1f77b4" };
    store.expressions.push(plot, { ...plot, name: "ATT.Pitch" });
    await nextTick();
    expect(bar.querySelector("small").textContent).toBe("2");
    expect(bar.querySelector(".text-button")).toBeNull();

    clearExpressions(store);
    await nextTick();
    expect(bar.querySelector("small")).toBeNull();
    expect(bar.querySelector("[role=status]").textContent).toBe("2 removed");

    bar.querySelector(".text-button").click();
    await nextTick();
    expect(store.expressions).toHaveLength(2);
    await nextTick();
    expect(bar.querySelector("small").textContent).toBe("2");
    expect(bar.querySelector("[role=status]").textContent).toBe("");
});
