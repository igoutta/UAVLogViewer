import RcInputsViewer from "@/features/widgets/instances/RcInputsViewer.vue";

// channels: roll, pitch, throttle, yaw, from 0 to 100
const sticks = (radioMode, channels) =>
    RcInputsViewer.computed.sticks.call({
        state: { radioMode },
        channels,
        rollMap: 0,
        pitchMap: 1,
        throttleMap: 2,
        yawMap: 3,
        travel: RcInputsViewer.methods.travel,
    });

test("mode 2: throttle and yaw on the left, pitch and roll on the right", () => {
    const [left, right] = sticks("2", [100, 50, 0, 50]);
    // throttle down, roll to the right
    expect(left).toMatchObject({ vertical: "Throttle", horizontal: "Yaw" });
    expect([left.x, left.y]).toEqual([0, 35]);
    expect(right).toMatchObject({ vertical: "Pitch", horizontal: "Roll" });
    expect([right.x, right.y]).toEqual([35, 0]);
});

test("mode 1: throttle on the right", () => {
    const [left, right] = sticks("1", [50, 50, 100, 50]);
    expect([left.vertical, right.vertical]).toEqual(["Pitch", "Throttle"]);
    expect([right.x, right.y]).toEqual([0, -35]);
});

test("the sticks stay inside the gate", () => {
    const [left, right] = sticks("2", [130, -20, 140, -30]);
    expect([left.x, left.y, right.x, right.y]).toEqual([-35, -35, 35, 35]);
});

// a channel's place with those parameters
const positionWith = (params) => (value, channel) =>
    RcInputsViewer.methods.position.call(
        {
            pitchMap: 1,
            throttleMap: 2,
            state: { params: { get: (name) => params[name] } },
        },
        value,
        channel,
    );

test("the throttle goes from its minimum to its maximum, the others around their trim", () => {
    const params = {
        RC1_TRIM: 1510,
        RC3_MIN: 1050,
        RC3_MAX: 1950,
        RC3_TRIM: 1050,
    };
    const position = positionWith(params);
    expect([1050, 1500, 1950].map((value) => position(value, 2))).toEqual([
        0, 50, 100,
    ]);
    expect(position(1510, 0)).toBe(50);
    // without parameters
    expect(position(1600, 3)).toBe(60);
});

test("a low pitch is the stick forward", () => {
    const position = positionWith({});
    expect([1100, 1500, 1900].map((value) => position(value, 1))).toEqual([
        90, 50, 10,
    ]);
    const [, right] = sticks("2", [50, position(1100, 1), 0, 50]);
    expect(right.y).toBeLessThan(0);
});

test.each([
    ["RCn_REVERSED", { REVERSED: 1 }],
    ["RCn_REV, in old logs", { REV: -1 }],
])("a reversed channel: %s", (_, reversed) => {
    const [[name, value]] = Object.entries(reversed);
    const position = positionWith({
        [`RC1_${name}`]: value,
        [`RC2_${name}`]: value,
        [`RC3_${name}`]: value,
    });
    expect(position(1100, 0)).toBe(90);
    // back, as in a real log: 1100 asks for the nose up
    expect(position(1100, 1)).toBe(10);
    expect(position(2000, 2)).toBe(0);
    // not that one
    expect(position(1100, 3)).toBe(10);
});

describe("the sticks' data", () => {
    const open = async (messageTypes, messages) => {
        const asked = [];
        const heard = [];
        const widget = {
            state: { messageTypes, messages },
            $eventHub: {
                $emit: (event, type) => asked.push(type),
                $on: (event) => heard.push(event),
            },
            setTime() {},
            load: RcInputsViewer.methods.load,
        };
        await RcInputsViewer.methods.init.call(widget);
        return { asked, heard, at: (time) => widget.interpolated?.at(time) };
    };
    test("asks only for the message the log has and follows the time and the cursor", async () => {
        const RCIN = {
            time_boot_ms: [0, 10],
            C1: [1000, 1000],
            C2: [1100, 1100],
            C3: [1200, 1200],
            C4: [1300, 1300],
        };
        const { asked, heard, at } = await open({ RCIN: {} }, { RCIN });
        expect(asked).toEqual(["RCIN"]);
        expect(heard).toEqual(["cesium-time-changed", "hoveredTime"]);
        expect(at(5)).toEqual([1000, 1100, 1200, 1300]);
    });

    test("the sticks of a DJI log, which has no parameters", async () => {
        const RC = {
            time_boot_ms: [0, 10, 20],
            aileronNormalized: [0, 1, 1],
            elevatorNormalized: [0, 1, 1],
            throttleNormalized: [0, -1, -1],
            rudderNormalized: [0, -0.5, -0.5],
        };
        const widget = {
            ...RcInputsViewer.methods,
            state: { messageTypes: { RC: {} }, messages: { RC } },
            $eventHub: { $emit() {}, $on() {} },
        };
        await widget.init();
        expect(widget.channels).toEqual([50, 50, 50, 50]);
        widget.setTime(10);
        const [left, right] = sticks("2", widget.channels);
        // throttle down and rudder half to the left; stick forward and to the right
        expect([left.x, left.y]).toEqual([-17.5, 35]);
        expect([right.x, right.y]).toEqual([35, -35]);
    });

    test("asks for nothing when the log has neither", async () => {
        const { asked, heard } = await open({ ATT: {} }, {});
        expect([asked, heard]).toEqual([[], []]);
    });
});
