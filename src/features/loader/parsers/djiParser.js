import { DJILog } from "dji-log-parser-js";

// the first version whose logs are encrypted
const ENCRYPTED_VERSION = 13;

// DJI gives the keys of a log, but browsers can't read its answer: the server of the app asks for them
// (dji-keychains, next to index.html). This worker is in static/, or in src/ in the dev server.
const KEYS_URL = new URL(
    import.meta.env.DEV ? "/dji-keychains" : "../dji-keychains",
    globalThis.location.href,
).href;

async function keysOf(log) {
    try {
        return await log.fetchKeychains(
            "f05e96fa44f3f36eb9962948bac0f77",
            KEYS_URL,
        );
    } catch (cause) {
        throw new Error(
            "this DJI log is encrypted, and its keys could not be obtained from DJI",
            { cause },
        );
    }
}

const isObject = (value) =>
    typeof value === "object" && value !== null && !Array.isArray(value);

// The fields of a section as [name, value] pairs, those of an object inside it as "object_field"
function fieldsOf(section, prefix = "") {
    return Object.entries(section).flatMap(([name, value]) =>
        isObject(value)
            ? fieldsOf(value, `${prefix}${name}_`)
            : [[prefix + name, value]],
    );
}

// Plots only draw numbers: yes and no are 1 and 0
const plottable = (value) =>
    typeof value === "boolean" ? Number(value) : value;

// the items of the longest list in a column: 0 when it has none
const listLength = (values) =>
    values.reduce(
        (max, value) =>
            Array.isArray(value) ? Math.max(max, value.length) : max,
        0,
    );

// A frame can lack a field, or items of a list, as those of the battery in the first ones. Plots
// leave a gap where there is NaN.
function filled(values) {
    const length = listLength(values);
    return length === 0
        ? values.map((value) => value ?? Number.NaN)
        : values.map((list) =>
              Array.from({ length }, (_, i) => list?.[i] ?? Number.NaN),
          );
}

// The frames, which have every section, as columns
function messagesOf(frames, startTime) {
    const messages = {};
    for (const [section, content] of Object.entries(frames[0])) {
        // its date, and the aircraft around (adsb): none or several in each frame
        if (section === "custom" || Array.isArray(content)) {
            continue;
        }
        const columns = {
            time_boot_ms: frames.map(
                ({ custom }) => new Date(custom.dateTime).getTime() - startTime,
            ),
        };
        for (const [i, frame] of frames.entries()) {
            for (const [name, value] of fieldsOf(frame[section])) {
                columns[name] ??= new Array(frames.length).fill();
                columns[name][i] = plottable(value);
            }
        }
        for (const [name, values] of Object.entries(columns)) {
            columns[name] = filled(values);
        }
        // as the message names of the other logs, which plots need in upper case
        messages[section.toUpperCase()] = columns;
    }
    return messages;
}

// What the menu offers of a column: the field, each item of a list, or nothing for texts
function menuNames(name, values) {
    if (values.some(Number.isFinite)) {
        return [name];
    }
    return Array.from(
        { length: listLength(values) },
        (_, i) => `${name}[${i}]`,
    ).filter((_, i) => values.some((list) => Number.isFinite(list[i])));
}

function messageTypesOf(messages) {
    const types = {};
    for (const [message, columns] of Object.entries(messages)) {
        const expressions = Object.entries(columns)
            .filter(([name]) => name !== "time_boot_ms")
            .flatMap(([name, values]) => menuNames(name, values));
        if (expressions.length > 0) {
            types[message] = {
                expressions,
                complexFields: expressions.map((name) => ({
                    name,
                    units: "?",
                    multiplier: 1,
                })),
            };
        }
    }
    return types;
}

class DjiParser {
    loadType() {
        // processData() reads every message: none is left for later, as in the other logs
    }

    async processData(data) {
        const log = new DJILog(new Uint8Array(data));
        // only these logs need a connection
        const keychains =
            log.version >= ENCRYPTED_VERSION ? await keysOf(log) : undefined;
        const frames = log.frames(keychains);
        const startTime = new Date(frames[0].custom.dateTime).getTime();
        const messages = messagesOf(frames, startTime);
        self.postMessage({ metadata: { startTime } });
        self.postMessage({ availableMessages: messageTypesOf(messages) });
        self.postMessage({ messages });
        self.postMessage({ messagesDoneLoading: true });
    }
}
export default DjiParser;
