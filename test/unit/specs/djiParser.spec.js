import { DjiDataExtractor } from "@/features/loader/extractors/djiDataExtractor.js";
import DjiParser from "@/features/loader/parsers/djiParser.js";
import { findMessages } from "@/features/plot/lib/expressionEvaluator.js";

const log = vi.hoisted(() => ({
    version: 8,
    frames: [],
    fetchKeychains: null,
}));

vi.mock("dji-log-parser-js", () => ({
    DJILog: class {
        version = log.version;
        fetchKeychains = log.fetchKeychains;
        frames = () => log.frames;
    },
}));

const plane = { icao: "4CA123", callsign: "EIN123" };
const frame = (second, homeAltitude, others = {}) => ({
    custom: { dateTime: `2026-01-01T00:00:0${second}Z` },
    osd: {
        latitude: 45,
        longitude: 16,
        altitude: homeAltitude + second,
        isMotorOn: second > 1,
        flycState: "GPSAtti",
        ...others,
    },
    gimbal: { pitch: -10 * second },
    battery: { cellVoltages: second === 0 ? [] : [3.7, 3.8] },
    battery1: {},
    home: { altitude: homeAltitude },
    adsb: second === 2 ? [plane] : [],
});

async function parse() {
    const posted = {};
    self.postMessage = (message) => Object.assign(posted, message);
    await new DjiParser().processData(new ArrayBuffer(0));
    return posted;
}

beforeEach(() => {
    log.version = 8;
    log.fetchKeychains = vi.fn(async () => []);
    log.frames = [
        frame(0, 0),
        frame(1, 0),
        frame(2, 2500),
        frame(3, 2500, { windSpeed: 4 }),
    ];
});

test("the fields of a DJI log can be plotted by their names in the menu", async () => {
    const { availableMessages, messages } = await parse();
    for (const type of Object.keys(availableMessages)) {
        expect(findMessages(`${type}.x`)).toEqual([[type, "x"]]);
    }
    expect(messages.GIMBAL.pitch).toEqual([-0, -10, -20, -30]);
    expect(messages.GIMBAL.time_boot_ms).toEqual([0, 1000, 2000, 3000]);
    expect(availableMessages.BATTERY.expressions).toEqual([
        "cellVoltages[0]",
        "cellVoltages[1]",
    ]);
    // neither the texts, nor the batteries that the drone lacks
    expect(availableMessages.OSD.expressions).not.toContain("flycState");
    expect(availableMessages).not.toHaveProperty("BATTERY1");
});

test("yes and no are numbers, and a field can start late", async () => {
    const { OSD } = (await parse()).messages;
    expect(OSD.isMotorOn).toEqual([0, 0, 1, 1]);
    expect(OSD.windSpeed).toEqual([Number.NaN, Number.NaN, Number.NaN, 4]);
});

test("a list has all its items from the start, for the plots", async () => {
    const { cellVoltages } = (await parse()).messages.BATTERY;
    expect(cellVoltages.slice(0, 2)).toEqual([
        [Number.NaN, Number.NaN],
        [3.7, 3.8],
    ]);
});

test("only the encrypted logs ask DJI for their keys", async () => {
    await parse();
    expect(log.fetchKeychains).not.toHaveBeenCalled();
    log.version = 13;
    await parse();
    expect(log.fetchKeychains).toHaveBeenCalledOnce();
    // through the app's own server
    const [, url] = log.fetchKeychains.mock.calls[0];
    expect(new URL(url).host).toBe(location.host);
});

test("without the keys, the error says why", async () => {
    log.version = 14;
    log.fetchKeychains = vi.fn(async () => {
        throw new Error("DJI Api error: Unable to fetch request");
    });
    await expect(parse()).rejects.toThrow("this DJI log is encrypted");
});

test("the track starts when the altitude of the home is known", async () => {
    const { messages } = await parse();
    const { OSD } = DjiDataExtractor.extractTrajectory(messages, "OSD");
    expect(OSD.startAltitude).toBe(2502);
    expect(OSD.trajectory.map(([, , altitude]) => altitude)).toEqual([
        2502, 2503,
    ]);
});
