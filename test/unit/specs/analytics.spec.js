import { loadAnalytics } from "@/app/analytics.js";

const loaders = () =>
    document.querySelectorAll('script[src*="googletagmanager.com"]');

afterEach(() => {
    for (const script of loaders()) {
        script.remove();
    }
    delete globalThis.dataLayer;
});

test.each([
    "localhost",
    "logs.example.org",
    "ardupilot.org.example.com",
    "fakeardupilot.org",
])("%s does not count as a visit", (hostname) => {
    loadAnalytics(hostname);
    expect(loaders()).toHaveLength(0);
    expect(globalThis.dataLayer).toBeUndefined();
});

test.each(["plot.ardupilot.org", "plotbeta.ardupilot.org"])(
    "%s counts for ArduPilot's two properties",
    (hostname) => {
        loadAnalytics(hostname);
        expect(loaders()).toHaveLength(1);
        const calls = globalThis.dataLayer.map((call) => [...call]);
        expect(calls.map(([name]) => name)).toEqual(["js", "config", "config"]);
        expect(calls.slice(1).map(([, property]) => property)).toEqual([
            "G-CVQXD7KT3F",
            "G-YTKXG38B06",
        ]);
    },
);
