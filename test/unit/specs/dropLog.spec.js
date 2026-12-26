import { createApp, nextTick } from "vue";
import { store } from "@/shared/stores/index.js";
import { eventHub } from "@/shared/lib/eventHub.js";

const parsed = [];
vi.stubGlobal(
    "Worker",
    class {
        postMessage(message) {
            parsed.push(message);
        }
    },
);
const { default: FileManager } =
    await import("@/features/loader/components/FileManager.vue");

// jsdom has no DataTransfer
function drag(type, dataTransfer) {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { dataTransfer });
    document.body.dispatchEvent(event);
    return event;
}
const log = () => ({
    name: "flight.bin",
    arrayBuffer: async () => new ArrayBuffer(8),
});
const drop = () => drag("drop", { types: ["Files"], files: [log()] });

let app, manager;
beforeEach(() => {
    parsed.length = 0;
    Object.assign(store, {
        processDone: false,
        processPercentage: -1,
        expressions: [],
    });
    document.body.innerHTML = '<div id="start-page"></div><div id="app"></div>';
    app = createApp(FileManager);
    app.config.globalProperties.$eventHub = eventHub;
    app.config.globalProperties.$router = { replace: vi.fn() };
    manager = app.mount("#app");
});
afterEach(() => app.unmount());

test("a log can be dropped anywhere on the page", async () => {
    expect(drag("dragover", { types: ["Files"] }).defaultPrevented).toBe(true);
    expect(manager.dragging).toBe(true);
    expect(drop().defaultPrevented).toBe(true);
    expect(manager.dragging).toBe(false);
    await vi.waitFor(() => expect(parsed).toHaveLength(1));
    // another one while it loads would mix with it
    drop();
    await nextTick();
    expect(parsed).toHaveLength(1);
});

test("dragging a text is not opening a log", () => {
    const over = drag("dragover", { types: ["text/plain"] });
    expect(over.defaultPrevented).toBe(false);
    expect(manager.dragging).toBe(false);
});

test("dropping a log asks before losing the plots", async () => {
    Object.assign(store, {
        processDone: true,
        expressions: [{ name: "ATT.Roll" }],
    });
    drop();
    expect(manager.askingToReplace).toBe(true);
    manager.cancelReplace();
    await nextTick();
    expect(parsed).toHaveLength(0);

    drop();
    manager.replace();
    await vi.waitFor(() => expect(parsed).toHaveLength(1));
    expect(parsed[0].action).toBe("parse");
});
