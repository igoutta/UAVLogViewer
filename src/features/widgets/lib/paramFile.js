// A parameter file as Mission Planner writes them, which other ground stations read too: "NAME,value"
// lines. The comments, which start with #, are skipped when it is loaded.
export function paramFile(title, parameters) {
    const lines = parameters.map(([name, value]) => `${name},${value}`);
    return [`# ${title}`, `# Date: ${new Date()}`, ...lines, ""].join("\n");
}
