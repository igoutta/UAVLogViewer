import { paramFile } from "@/features/widgets/lib/paramFile.js";

// as Mission Planner's ParamFile.loadParamFile reads them
const load = (text) =>
    Object.fromEntries(
        text
            .split("\n")
            .filter((line) => !line.startsWith("#"))
            .map((line) => line.split(/[ ,\t]+/).filter(Boolean))
            .filter((items) => items.length >= 2)
            .map(([name, value]) => [name, Number(value)]),
    );

test("Mission Planner reads the parameters, and skips the comments", () => {
    const text = paramFile("Parameters extracted from file a, b.bin", [
        ["ATC_RAT_RLL_P", 0.135],
        ["COMPASS_OFS_X", -18],
    ]);
    expect(text).toMatch(
        /^# Parameters extracted from file a, b\.bin\n# Date: /,
    );
    expect(text).toContain("\nATC_RAT_RLL_P,0.135\nCOMPASS_OFS_X,-18\n");
    expect(load(text)).toEqual({ ATC_RAT_RLL_P: 0.135, COMPASS_OFS_X: -18 });
});
