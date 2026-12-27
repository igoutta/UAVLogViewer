import { readFileSync } from "node:fs";
import "@/shared/lib/mavextra/mavextra";
import "@/shared/lib/mavextra/mymavextra";
import { createApp } from "vue";
import Guide from "@docs/expressions.md";
import { store } from "@/shared/stores/index.js";
import {
    compileExpression,
    findMessages,
} from "@/features/plot/lib/expressionEvaluator.js";

const guide = readFileSync("docs/expressions.md", "utf8").replaceAll("\r", "");
const helpers = ["mavextra", "mymavextra"].map((name) =>
    readFileSync(`src/shared/lib/mavextra/${name}.js`, "utf8"),
);

test("the examples of the guide compile", () => {
    const examples = [...guide.matchAll(/```text\n(.+?)\n```/gs)].flatMap(
        ([, lines]) => lines.split("\n"),
    );
    expect(examples.length).toBeGreaterThan(25);
    for (const example of examples) {
        const messages = findMessages(example).map(([message]) => message);
        expect(() => compileExpression(example, messages)).not.toThrow();
    }
});

test("the guide has every function, and only those that exist", () => {
    const inGuide = new Set(
        [...guide.matchAll(/`(\w+)\(/g)].map(([, name]) => name),
    );
    for (const name of inGuide) {
        expect(() => compileExpression(`${name}(1)`, [])).not.toThrow();
    }
    // what the other helpers use, not the plots
    const internal = new Set([
        "resetFilterState",
        "interpolate_table",
        "get_mag_field_ef",
    ]);
    const names = helpers
        .flatMap((code) => [
            ...code.matchAll(/^globalThis\.(\w+) = (?:function|\(|Math)/gm),
        ])
        .map(([, name]) => name)
        .filter((name) => !internal.has(name));
    expect(names.length).toBeGreaterThan(25);
    expect(names.filter((name) => !inGuide.has(name))).toEqual([]);
});

test("in the app, the examples that fit the log can be plotted", () => {
    store.messageTypes = { ATT: { expressions: ["Roll", "DesRoll"] } };
    const app = createApp(Guide);
    const $emit = vi.fn();
    app.config.globalProperties.$eventHub = { $emit };
    const root = document.createElement("div");
    app.mount(root);

    const example = "ATT.DesRoll - ATT.Roll";
    const plottable = [...root.querySelectorAll(".example__plot")];
    expect(plottable.length).toBeLessThan(5);
    plottable.find((button) => button.ariaLabel === `Plot ${example}`).click();
    expect($emit).toHaveBeenCalledWith("togglePlot", example);

    // the index leads to sections that exist
    const links = [...guide.matchAll(/\]\(#([\w-]+)\)/g)];
    expect(links.length).toBeGreaterThan(5);
    for (const [, section] of links) {
        expect(root.querySelector(`#guide-${section}`)).not.toBeNull();
    }
    app.unmount();
    store.messageTypes = {};
});
