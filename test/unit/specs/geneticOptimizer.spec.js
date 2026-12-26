import { geneticOptimizer } from "@/features/widgets/lib/geneticOptimizer.js";

const target = [20, -35];
const error = ([x, y]) => Math.hypot(x - target[0], y - target[1]);
const bounds = [
    [-1000, 1000],
    [-1000, 1000],
];

test("a fit keeps the best it found, also when it starts almost right", async () => {
    const start = [21, -34];
    const runs = Array.from({ length: 10 }, async () => {
        const history = [];
        const result = await geneticOptimizer(error, start, bounds, {
            maxGenerations: 20,
            onProgress: (score) => history.push(score),
        });
        // each generation is as good as the previous one, or better
        expect(history).toEqual(history.toSorted((a, b) => b - a));
        expect(history).toHaveLength(20);
        expect(error(result)).toBeLessThanOrEqual(history.at(-1));
        expect(error(result)).toBeLessThanOrEqual(error(start));
    });
    await Promise.all(runs);
});
