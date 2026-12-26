import MagFitTool from "@/features/widgets/instances/MagFitTool.vue";
import "@/shared/lib/mavextra/mavextra.js";

// two compass samples with the attitude that the tool gives them
function samples(messages) {
    return MagFitTool.computed.compassDataAugmentedWithATT.call({
        compassDataRemovedOffsets: [{ time: [0, 50], magX: [1, 2] }],
        state: { messages },
    });
}

test("the attitude is in degrees with every log: telemetry has it in radians", () => {
    const degrees = [10, 20];
    const radians = degrees.map((value) => (value * Math.PI) / 180);
    const time = { time_boot_ms: [0, 100] };
    const [dataflash] = samples({
        ATT: { ...time, Roll: degrees, Pitch: degrees, Yaw: degrees },
    });
    const [telemetry] = samples({
        ATTITUDE: { ...time, roll: radians, pitch: radians, yaw: radians },
    });
    for (const angle of ["roll", "pitch", "yaw"]) {
        expect(dataflash[angle]).toEqual([10, 20]);
        expect(telemetry[angle][0]).toBeCloseTo(10, 3);
        expect(telemetry[angle][1]).toBeCloseTo(20, 3);
    }
});

// the tool with these messages and parameters, in a place with 4.4 degrees of west declination
function toolWith(messages, { parameters = {}, positionValid = true } = {}) {
    const tool = {
        ...MagFitTool.methods,
        loading: true,
        state: { messages },
        parameters,
        positionValid,
        declination: -4.4,
        isTlog: true,
        get liveCompasses() {
            return MagFitTool.computed.liveCompasses.call(this);
        },
        get hasOffsets() {
            return MagFitTool.computed.hasOffsets.call(this);
        },
    };
    tool.computeData();
    return tool;
}
const imu = (value) => ({
    time_boot_ms: [0, 100],
    xmag: [0, value],
    ymag: [0, value],
    zmag: [0, value],
});

test("a log without compass data does not wait for it forever", () => {
    expect(toolWith({ OSD: {} })).toMatchObject({
        loading: false,
        liveCompasses: [],
    });
});

test("the compasses that are always at 0 are not there; the others keep their number", () => {
    const tool = toolWith({
        RAW_IMU: imu(0),
        SCALED_IMU2: imu(120),
        SCALED_IMU3: imu(130),
    });
    expect(tool.liveCompasses).toEqual([1, 2]);
    expect([tool.diffCompassA, tool.diffCompassB]).toEqual([1, 2]);
});

test("the headings need no parameters: the declination is the place's", () => {
    const messages = { RAW_IMU: imu(100), SCALED_IMU2: imu(120) };
    expect(toolWith(messages).headingExpression("RAW_IMU")).toBe(
        "mag_heading(RAW_IMU, ATTITUDE, -4.40)",
    );
    const lost = toolWith(messages, { positionValid: false });
    expect(lost.headingExpression("RAW_IMU")).toBe(
        "mag_heading(RAW_IMU, ATTITUDE)",
    );
    expect(lost.headingDiffExpression("RAW_IMU", "SCALED_IMU2")).toBe(
        "abs(angle_diff(mag_heading(RAW_IMU, ATTITUDE, 0), mag_heading(SCALED_IMU2, ATTITUDE, 0)))",
    );
});

test("unknown offsets do not show as 0", () => {
    const corrections = { offsets: { x: 5, y: 0, z: -18 }, scaling: 1 };
    const shown = (parameters) =>
        toolWith({}, { parameters }).shownOffsets(corrections);
    expect(shown({})).toEqual(["?", "?", "?", "?"]);
    expect(shown({ COMPASS_OFS_X: 5 })).toEqual([
        "5.00",
        "0.00",
        "-18.00",
        "1.00",
    ]);
});

test("a heading with a component of the field at 0 is a heading", () => {
    const level = { roll: 0, pitch: 0, yaw: 0 };
    const field = { xmag: 100, ymag: 0, zmag: 0 };
    expect(globalThis.mag_heading(field, level, -4.4)).toBeCloseTo(-4.4);
});
