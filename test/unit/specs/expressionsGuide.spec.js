import { readFileSync } from "node:fs";
import "@/shared/lib/mavextra/mavextra";
import "@/shared/lib/mavextra/mymavextra";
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
