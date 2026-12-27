// ArduPilot's visits (Google Analytics): plotbeta.ardupilot.org and plot.ardupilot.org
const PROPERTIES = ["G-CVQXD7KT3F", "G-YTKXG38B06"];

// Only on ArduPilot's own sites: a fork, a container or a development server would count as visits of
// theirs, and would tell Google about its users.
export function loadAnalytics(hostname = location.hostname) {
    if (!hostname.endsWith(".ardupilot.org")) {
        return;
    }
    globalThis.dataLayer = globalThis.dataLayer || [];
    function gtag() {
        // gtag.js reads the arguments object itself; an array does not work
        globalThis.dataLayer.push(arguments);
    }
    gtag("js", new Date());
    for (const property of PROPERTIES) {
        gtag("config", property);
    }
    // one loader for both
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${PROPERTIES[0]}`;
    document.head.append(script);
}
