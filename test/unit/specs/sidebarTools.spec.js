import { toolsFor } from "@/features/sidebar/lib/tools.js";
import { store } from "@/shared/stores/index.js";

const names = (log) =>
    toolsFor({ messageTypes: {}, textMessages: [], ...log }).map(
        ({ name }) => name,
    );
const compass = (...expressions) => ({ expressions });

test("a tool shows only when the log has its data", () => {
    // DJI
    expect(names({ messageTypes: { OSD: {}, RC: {} } })).toEqual([
        "Attitude",
        "RC Inputs",
    ]);
    // telemetry
    const messageTypes = { ATTITUDE: {}, RAW_IMU: compass("xacc", "xmag") };
    const textMessages = [[0, 6, "Hello"]];
    expect(names({ messageTypes, textMessages, params: {} })).toEqual([
        "Attitude",
        "RC Inputs",
        "Parameters",
        "Messages",
        "Sensors",
        "Mag Fit",
    ]);
});

test("before the first log there is nothing for them", () => {
    expect(toolsFor(store).map(({ name }) => name)).toEqual([
        "Attitude",
        "RC Inputs",
    ]);
});

test("Mag Fit needs a compass and the attitude, and the EKF Helper the status", () => {
    const MAG = compass("MagX", "MagY", "MagZ");
    expect(names({ messageTypes: { ATT: {}, "MAG[0]": MAG } })).toContain(
        "Mag Fit",
    );
    expect(names({ messageTypes: { MAG } })).not.toContain("Mag Fit");
    expect(
        names({ messageTypes: { ATT: {}, MAG: compass("Status") } }),
    ).not.toContain("Mag Fit");
    expect(names({ messageTypes: { "XKF4[0]": {} } })).toContain("EKF Helper");
});
