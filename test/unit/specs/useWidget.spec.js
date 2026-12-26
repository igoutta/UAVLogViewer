import { createApp, h } from "vue";
import { useWidget } from "@/features/widgets/core/useWidget.js";
import { eventHub } from "@/shared/lib/eventHub.js";

function open() {
    let widget;
    const app = createApp({
        setup(props, { emit }) {
            widget = useWidget(props, emit, {
                name: "Test",
                width: 100,
                height: 100,
                left: 0,
                top: 0,
            });
            return () =>
                h("div", { id: widget.getDivName() }, [
                    h("div", { class: "uav-widget__title" }, "Test"),
                    h("p", "content"),
                ]);
        },
    });
    app.mount(document.body.appendChild(document.createElement("div")));
    return { app, widget };
}

test("a closed window stops listening to the parameters", () => {
    const before = eventHub.listenerCount("paramsUpdated");
    const { app } = open();
    expect(eventHub.listenerCount("paramsUpdated")).toBe(before + 1);
    app.unmount();
    expect(eventHub.listenerCount("paramsUpdated")).toBe(before);
});

test("a window moves by its title, not by its content", () => {
    const { app, widget } = open();
    const drag = (selector) => {
        const mouse = (type, pageX, pageY) => {
            const event = new MouseEvent(type, { bubbles: true });
            // jsdom does not take them from the options
            Object.defineProperties(event, {
                pageX: { value: pageX },
                pageY: { value: pageY },
            });
            return event;
        };
        const start = document.querySelector(`#paneTest ${selector}`);
        // far from the corner that resizes: here every element is at 0, 0 and has no size
        start.dispatchEvent(mouse("mousedown", -500, -500));
        document.dispatchEvent(mouse("mousemove", -460, -470));
        document.dispatchEvent(mouse("mouseup", -460, -470));
        return [widget.left.value, widget.top.value];
    };
    expect(drag("p")).toEqual([0, 0]);
    expect(drag(".uav-widget__title")).toEqual([40, 30]);
    app.unmount();
});
