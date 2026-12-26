import AttitudeWidget from "@/features/widgets/instances/AttitudeWidget.vue";

// what the window shows at the start of a log with these messages
function shown(messages) {
    const widget = {
        ...AttitudeWidget.methods,
        state: { messages },
        $eventHub: { $on: vi.fn() },
    };
    AttitudeWidget.mounted.call(widget);
    return [widget.roll, widget.pitch, widget.yaw];
}
const times = [0, 100];

test("the attitude of each type of log, in degrees; the horizon turns against the roll", () => {
    const radians = [Math.PI / 18, 0];
    const ATTITUDE = {
        time_boot_ms: times,
        roll: radians,
        pitch: radians,
        yaw: radians,
    };
    for (const [i, value] of shown({ ATTITUDE }).entries()) {
        expect(value).toBeCloseTo([-10, 10, 10][i]);
    }
    const ATT = {
        time_boot_ms: times,
        Roll: [10, 0],
        Pitch: [5, 0],
        Yaw: [270, 0],
    };
    expect(shown({ ATT })).toEqual([-10, 5, 270]);
    // DJI
    const OSD = {
        time_boot_ms: times,
        roll: [10, 0],
        pitch: [5, 0],
        yaw: [-90, 0],
    };
    expect(shown({ OSD })).toEqual([-10, 5, -90]);
});

test("a log without attitude leaves the window as it is", () => {
    expect(shown({})).toEqual([undefined, undefined, undefined]);
});
