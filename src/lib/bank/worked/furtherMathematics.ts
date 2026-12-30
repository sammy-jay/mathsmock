import { all, calculations, down, frac, num, plus, sum, times, up } from "@/lib/bank/worked/tools";
import { SUBJECTS } from "@/lib/subjects";

const make = calculations(SUBJECTS.furtherMathematics, "FM");
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
const choose = (n: number, r: number): number => factorial(n) / factorial(r) / factorial(n - r);
const vector = (x: number, y: number) => `${times(x, "i")}${plus(y, "j")}`;

export const workedFurtherMathematics = [
  ...make("SS1", "BOP", "Binary Operations and Functions", "average", [[2, 3, 4, 5], [3, 1, 2, 6], [1, 4, 3, 7], [2, 5, 6, 2], [4, 3, 5, 3], [3, 2, 4, 8]], (p, q, a, b) => ({
    prompt: `An operation * is defined on the real numbers by a * b = ${times(p, "a")} + ${times(q, "b")} − ab. Find ${a} * ${b}.`, answer: num(p * a + q * b - a * b), wrong: all([p * a + q * b + a * b, p * a + q * b, p * b + q * a - a * b, a * b - p * a - q * b, p * a - q * b]), working: `${p} × ${a} + ${q} × ${b} − ${a} × ${b} = ${p * a} + ${q * b} − ${a * b} = ${num(p * a + q * b - a * b)}.`,
  })),
  ...make("SS1", "COM", "Binary Operations and Functions", "average", [[2, 3, 4], [3, -1, 2], [5, 2, 3], [4, -3, 5], [2, 7, 3], [3, 4, 4]], (a, b, x) => ({
    prompt: `If f(x) = ${a}x${plus(b)} and g(x) = x², find f(g(${x})).`, answer: num(a * x * x + b), wrong: all([(a * x + b) ** 2, a * x + b, a * x * x, (a * x) ** 2 + b, x * x + b]), working: `g(${x}) = ${x * x}. f(${x * x}) = ${a} × ${x * x}${plus(b)} = ${num(a * x * x + b)}.`,
  })),
  ...make("SS1", "DOT", "Vectors", "average", [[3, 4, 2, 5], [6, -2, 3, 4], [1, 7, 5, -2], [-4, 3, 2, 6], [8, 1, -3, 5], [2, -5, 4, -3]], (a, b, c, d) => ({
    prompt: `Find the scalar product of ${vector(a, b)} and ${vector(c, d)}.`, answer: num(a * c + b * d), wrong: all([a * c - b * d, a * d + b * c, a + b + c + d, (a + b) * (c + d)]), working: `${num(a)} × ${c < 0 ? `(${num(c)})` : c} + ${b < 0 ? `(${num(b)})` : b} × ${d < 0 ? `(${num(d)})` : d} = ${num(a * c)}${plus(b * d)} = ${num(a * c + b * d)}.`,
  })),
  ...make("SS1", "MAG", "Vectors", "average", [[1, 2, 4, 6], [2, -1, 7, 11], [3, 5, 9, 13], [-2, 1, 6, 16], [0, 4, 12, 9], [-1, -3, 6, 21]], (a, b, c, d) => {
    const x = c - a, y = d - b, size = Math.sqrt(x * x + y * y);
    return { prompt: `P is the point (${num(a)}, ${num(b)}) and Q is the point (${num(c)}, ${num(d)}). Find the length of the vector PQ.`, answer: num(size), wrong: all([x + y, size * size, y - x, size + 1, size + 2]), working: `PQ = ${vector(x, y)}. Its length is √(${x}² + ${y}²) = √${x * x + y * y} = ${num(size)}.` };
  }),
  ...make("SS1", "ROT", "Quadratic Equations", "average", [[2, -8, 5], [3, 12, -4], [1, -7, 10], [4, -20, 9], [5, 15, 2], [2, -14, 3]], (a, b, c) => ({
    prompt: `The roots of ${times(a, "x²")}${plus(b, "x")}${plus(c)} = 0 are α and β. Find α + β.`, answer: frac(-b, a), wrong: [frac(b, a), frac(c, a), frac(-c, a), num(-b), frac(-b, 2 * a)], working: `α + β = −b/a = ${num(-b)}/${a} = ${frac(-b, a)}.`,
  })),
  ...make("SS1", "SQS", "Quadratic Equations", "challenging", [[5, 3], [7, 4], [6, 2], [4, -3], [8, 5], [3, -6]], (s, p) => ({
    prompt: `The sum of the roots α and β of a quadratic equation is ${s} and their product is ${num(p)}. Find α² + β².`, answer: num(s * s - 2 * p), wrong: all([s * s, s * s + 2 * p, s * s - p, 2 * s - p]), working: `α² + β² = (α + β)² − 2αβ = ${s * s}${plus(-2 * p)} = ${num(s * s - 2 * p)}.`,
  })),
  ...make("SS1", "GPI", "Sequences and Series", "average", [[8, 1, 2], [9, 1, 3], [12, 1, 4], [6, 2, 3], [10, 3, 5], [15, 1, 6]], (a, p, q) => ({
    prompt: `Find the sum to infinity of a geometric progression with first term ${a} and common ratio ${p}/${q}.`, answer: num((a * q) / (q - p)), wrong: [frac(a * q, q + p), frac(a * p, q), num(a * q), num((a * q) / (q - p) + 2), num(a + q)], working: `S = a/(1 − r) = ${a} ÷ ${q - p}/${q} = ${num((a * q) / (q - p))}.`,
  })),
  ...make("SS1", "LGE", "Indices and Logarithms", "average", [[2, 5, 3], [3, 2, 2], [5, 4, 2], [2, 3, 5], [4, 6, 2], [3, 7, 3]], (b, k, n) => ({
    prompt: `Solve log${down(b)}(x${plus(-k)}) = ${n}.`, answer: `x = ${num(b ** n + k)}`, wrong: [b ** n - k, b * n + k, b ** n, n ** b + k, b ** n + k + 1].map((value) => `x = ${num(value)}`), working: `x${plus(-k)} = ${b}${up(n)} = ${b ** n}, so x = ${b ** n + k}.`,
  })),

  ...make("SS2", "REM", "Polynomials", "average", [[2, -3, 4, 2], [1, 5, -7, 1], [3, -2, 6, -1], [1, -4, 9, 3], [2, 3, -5, -2], [1, 2, 8, 2]], (a, b, c, k) => {
    const f = (x: number) => a * x ** 3 + b * x + c;
    return { prompt: `Find the remainder when ${times(a, "x³")}${plus(b, "x")}${plus(c)} is divided by x${plus(-k)}.`, answer: num(f(k)), wrong: all([f(-k), c, f(k) + k * 2, f(0) + a + b, f(k) - 3]), working: `By the remainder theorem, put x = ${num(k)}: ${num(a * k ** 3)}${plus(b * k)}${plus(c)} = ${num(f(k))}.` };
  }),
  ...make("SS2", "BIN", "Polynomials", "challenging", [[5, 2, 2], [6, 3, 2], [4, 2, 3], [7, 2, 2], [5, 3, 3], [6, 2, 4]], (n, a, r) => ({
    prompt: `Find the coefficient of x${up(r)} in the expansion of (1 + ${a}x)${up(n)}.`, answer: num(choose(n, r) * a ** r), wrong: all([choose(n, r), choose(n, r) * a, a ** r, choose(n, r) * a ** (r + 1), choose(n, r - 1) * a ** r]), working: `${up(n)}C${down(r)} × ${a}${up(r)} = ${choose(n, r)} × ${a ** r} = ${num(choose(n, r) * a ** r)}.`,
  })),
  ...make("SS2", "CIR", "The Circle and Conics", "average", [[2, 3, 5], [-1, 4, 3], [3, -2, 6], [-4, -5, 7], [6, 1, 4], [0, -3, 8]], (a, b, r) => {
    const circle = (x: number, y: number, right: number) => `${x ? `(x${plus(-x)})²` : "x²"} + ${y ? `(y${plus(-y)})²` : "y²"} = ${right}`;
    return { prompt: `Find the equation of the circle with centre (${num(a)}, ${num(b)}) and radius ${r}.`, answer: circle(a, b, r * r), wrong: [circle(-a, -b, r * r), circle(a, b, r), circle(b, a, r * r), circle(a, b, 2 * r)], working: `The equation is (x − a)² + (y − b)² = r², with r² = ${r * r}.` };
  }),
  ...make("SS2", "PRM", "Permutations and Probability", "average", [["LEVEL", 5, [2, 2]], ["BANANA", 6, [3, 2]], ["PEPPER", 6, [3, 2]], ["LAGOS", 5, []], ["COFFEE", 6, [2, 2]], ["SCHOOL", 6, [2]]] as [string, number, number[]][], (word, n, repeats) => {
    const right = repeats.reduce((total, count) => total / factorial(count), factorial(n));
    return { prompt: `In how many different ways can the letters of the word ${word} be arranged?`, answer: num(right), wrong: all([factorial(n), factorial(n) / 2, right * 2, right / 2, factorial(n - 1), n * n]), working: repeats.length ? `There are ${n} letters, and some repeat ${repeats.join(" and ")} times: ${n}! ÷ (${repeats.map((count) => `${count}!`).join(" × ")}) = ${num(right)}.` : `All ${n} letters are different: ${n}! = ${num(right)}.` };
  }),
  ...make("SS2", "CHS", "Permutations and Probability", "average", [[8, 3], [7, 2], [9, 4], [10, 3], [6, 4], [12, 2]], (n, r) => ({
    prompt: `In how many ways can a team of ${r} be chosen from ${n} players?`, answer: num(choose(n, r)), wrong: all([factorial(n) / factorial(n - r), n * r, choose(n, r - 1), choose(n - 1, r), n ** 2]), working: `${up(n)}C${down(r)} = ${n}!/(${r}! × ${n - r}!) = ${num(choose(n, r))}.`,
  })),
  ...make("SS2", "PRD", "Differentiation", "challenging", [[3, 2, 1, 1], [2, -1, 3, 2], [1, 4, 2, 1], [4, 1, -5, 2], [5, -3, 1, 1], [2, 3, -1, 3]], (a, b, c, x) => ({
    prompt: `If y = (${times(a, "x")}${plus(b)})(x²${plus(c)}), find dy/dx when x = ${x}.`, answer: num(a * (x * x + c) + (a * x + b) * 2 * x), wrong: all([a * 2 * x, (a * x + b) * 2 * x, a * (x * x + c) - (a * x + b) * 2 * x, (a * x + b) * (x * x + c), a * (x * x + c) + (a * x + b) * 2 * x + 2]), working: `Product rule: ${a}(x²${plus(c)}) + 2x(${times(a, "x")}${plus(b)}). At x = ${x} this is ${num(a * (x * x + c))}${plus((a * x + b) * 2 * x)} = ${num(a * (x * x + c) + (a * x + b) * 2 * x)}.`,
  })),
  ...make("SS2", "CHN", "Differentiation", "average", [[3, 1, 4], [2, -5, 3], [5, 2, 4], [4, -3, 5], [3, 7, 6], [6, 1, 3]], (a, b, n) => {
    const power = (front: number, index: number) => `${front}(${a}x${plus(b)})${up(index)}`;
    return { prompt: `Differentiate (${a}x${plus(b)})${up(n)} with respect to x.`, answer: power(a * n, n - 1), wrong: [power(n, n - 1), power(a * n, n), power(a, n - 1), power(a * (n - 1), n - 1)], working: `By the chain rule: ${n}(${a}x${plus(b)})${up(n - 1)} × ${a}.` };
  }),

  ...make("SS3", "INT", "Integration", "average", [[3, 2, 2], [6, -4, 1], [3, 8, 3], [9, 2, 2], [6, 10, 1], [12, -6, 2]], (a, b, k) => {
    const right = (a / 3) * k ** 3 + (b / 2) * k * k;
    return { prompt: `Evaluate the integral of (${a}x²${plus(b, "x")}) from x = 0 to x = ${k}.`, answer: num(right), wrong: all([a * k * k + b * k, 2 * a * k + b, (a / 3) * k ** 3, a * k ** 3 + b * k * k, right + 2, right - 3]), working: `The integral is ${times(a / 3, "x³")}${plus(b / 2, "x²")}. At x = ${k} it is ${num(right)}, and at x = 0 it is 0.` };
  }),
  ...make("SS3", "DET", "Matrices and Transformations", "challenging", [[2, 1, 3, 0, 4, 1, 5, 2, 1], [1, 2, 0, 3, 1, 4, 2, 0, 1], [3, 0, 2, 1, 2, 1, 0, 4, 1], [1, 1, 2, 2, 3, 1, 4, 0, 2], [2, 3, 1, 1, 0, 2, 3, 1, 1], [4, 1, 0, 2, 2, 1, 1, 3, 2]], (a, b, c, d, e, f, g, h, i) => {
    const [first, second, third] = [e * i - f * h, d * i - f * g, d * h - e * g];
    const right = a * first - b * second + c * third;
    return { prompt: `Find the determinant of the matrix with rows (${a}, ${b}, ${c}), (${d}, ${e}, ${f}) and (${g}, ${h}, ${i}).`, answer: num(right), wrong: all([a * first + b * second + c * third, a * e * i, -right, right + 4, right - 6]), working: `${a}(${num(first)}) − ${b}(${num(second)}) + ${c}(${num(third)}) = ${num(right)}.` };
  }),
  ...make("SS3", "BNM", "Statistics and Probability Distributions", "challenging", [[4, 2], [5, 3], [6, 2], [4, 1], [5, 1], [6, 3]], (n, r) => ({
    prompt: `A fair coin is tossed ${n} times. Find the probability of getting exactly ${r} head${r > 1 ? "s" : ""}.`, answer: frac(choose(n, r), 2 ** n), wrong: [frac(1, 2 ** n), frac(r, n), frac(choose(n, r) - 1, 2 ** n), frac(choose(n, r) + 2, 2 ** n), frac(r, 2 ** n)], working: `${up(n)}C${down(r)} × (½)${up(n)} = ${choose(n, r)}/${2 ** n}${frac(choose(n, r), 2 ** n) === `${choose(n, r)}/${2 ** n}` ? "" : ` = ${frac(choose(n, r), 2 ** n)}`}.`,
  })),
  ...make("SS3", "RNK", "Statistics and Probability Distributions", "challenging", [[5, [1, 1, 0, 1, 1]], [5, [2, 1, 1, 0, 0]], [6, [1, 2, 1, 0, 0, 2]], [5, [2, 0, 2, 1, 1]], [6, [3, 1, 1, 1, 0, 0]], [5, [0, 3, 1, 1, 1]]] as [number, number[]][], (n, gaps) => {
    const squares = sum(gaps.map((gap) => gap * gap));
    const right = 1 - (6 * squares) / (n * (n * n - 1));
    return { prompt: `Two judges rank ${n} contestants. The differences between their ranks are ${gaps.join(", ")}. Find Spearman’s rank correlation coefficient, correct to 2 decimal places.`, answer: num(right), wrong: all([1 - right, -right, right / 2, 1 - squares / (n * (n * n - 1)), right + 0.05]), working: `Σd² = ${squares}. 1 − 6Σd²/[n(n² − 1)] = 1 − ${6 * squares}/${n * (n * n - 1)} = ${num(right)}.` };
  }),
  ...make("SS3", "MOT", "Statics and Dynamics", "average", [[2, 40, 5], [3, 60, 4], [1.5, 30, 6], [4, 90, 3], [2.5, 50, 4], [5, 80, 2]], (d, w, x) => ({
    prompt: `A uniform beam rests on a pivot at its centre. A weight of ${w} N hangs ${d} m from the pivot. What weight hung ${x} m from the pivot on the other side keeps the beam level?`, answer: `${num((w * d) / x)} N`, wrong: all([(w * x) / d, w, w * d, (w * d) / x + 5, (w * d) / x - 2], " N"), working: `The moments are equal: W × ${x} = ${w} × ${d} = ${w * d}, so W = ${num((w * d) / x)} N.`,
  })),
  ...make("SS3", "VEL", "Statics and Dynamics", "average", [[2, -9, 12, 3], [1, -6, 5, 4], [3, -4, 7, 2], [1, 2, -8, 3], [2, -5, 6, 1], [4, -10, 3, 2]], (a, b, c, t) => ({
    prompt: `A particle moves in a straight line so that its distance from O after t seconds is s = ${times(a, "t³")}${plus(b, "t²")}${plus(c, "t")} metres. Find its acceleration when t = ${t}.`, answer: `${num(6 * a * t + 2 * b)} m s⁻²`, wrong: all([3 * a * t * t + 2 * b * t + c, 6 * a * t, 6 * a * t + b, 3 * a * t + 2 * b, 6 * a * t - 2 * b], " m s⁻²"), working: `v = ${3 * a}t²${plus(2 * b, "t")}${plus(c)} and a = ${6 * a}t${plus(2 * b)}. At t = ${t}, a = ${num(6 * a * t + 2 * b)}.`,
  })),
];
