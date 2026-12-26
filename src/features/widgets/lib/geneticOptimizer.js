// Looks for the numbers, each within its bounds ([min, max]), with the lowest f(numbers). It is never
// worse than xStart: the best of each generation goes on to the next one as it is.
export async function geneticOptimizer(
    f,
    xStart,
    bounds,
    {
        populationSize = 100,
        mutationRate = 0.01,
        maxGenerations = 100,
        mutationSize = 0.05,
        onProgress = null,
    } = {},
) {
    let population = new Array(populationSize - 1)
        .fill()
        .map(() =>
            bounds.map(
                (bound) => optimizerRandom() * (bound[1] - bound[0]) + bound[0],
            ),
        );
    population.push(xStart);

    function runGeneration(generation) {
        if (generation >= maxGenerations) {
            return Promise.resolve();
        }

        const scores = population.map(f);
        const minScore = Math.min(...scores);
        const maxScore = Math.max(...scores);
        if (onProgress) {
            onProgress(minScore, generation, maxGenerations);
        }
        const fitness = scores.map(
            (score) => (maxScore - score) / (maxScore - minScore),
        );
        const totalFitness = fitness.reduce((a, b) => a + b, 0);
        const probs = fitness.map((fit) => fit / totalFitness);

        const children = Array.from({ length: populationSize - 1 }, () => {
            const parents = selectParents(population, probs);

            // Crossover
            const point = Math.floor(optimizerRandom() * bounds.length);
            let child = [
                ...parents[0].slice(0, point),
                ...parents[1].slice(point),
            ];

            // Mutation
            child = child.map((val, index) => {
                if (optimizerRandom() < mutationRate) {
                    const delta =
                        (optimizerRandom() - 0.5) *
                        mutationSize *
                        (bounds[index][1] - bounds[index][0]);
                    return Math.min(
                        Math.max(val + delta, bounds[index][0]),
                        bounds[index][1],
                    );
                } else {
                    return val;
                }
            });

            return child;
        });

        population = [bestOf(population, scores), ...children];
        if (generation < maxGenerations - 1) {
            return sleep(10).then(() => runGeneration(generation + 1));
        }
        return Promise.resolve();
    }

    await runGeneration(0);

    return bestOf(population, population.map(f));
}

function bestOf(population, scores) {
    const index = scores.reduce(
        (best, score, i) => (score < scores[best] ? i : best),
        0,
    );
    return population[index];
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function optimizerRandom() {
    return Math.random(); // NOSONAR - randomness is only used for optimization, not security.
}

function selectParents(population, probs) {
    return [selectParent(population, probs), selectParent(population, probs)];
}

function selectParent(population, probs) {
    let r = optimizerRandom();
    let index = 0;
    while (index < probs.length - 1 && (r -= probs[index]) > 0) index++;
    return population[index];
}
