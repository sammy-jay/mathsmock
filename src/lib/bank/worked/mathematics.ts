import { all, allNaira, calculations, down, frac, gcd, lcm, naira, num, ordered, plus, sum, times, up } from "@/lib/bank/worked/tools";
import { SUBJECTS } from "@/lib/subjects";

const make = calculations(SUBJECTS.mathematics, "MTH");
const inBase = (value: number, base: number) => value.toString(base) + down(base);

const jss1 = [
  ...make("JSS1", "HCF", "Factors and Multiples", "simple", [[24, 36], [18, 45], [28, 42], [40, 56], [30, 75], [48, 72]], (a, b) => {
    const h = gcd(a, b);
    return { prompt: `Find the highest common factor (HCF) of ${a} and ${b}.`, answer: num(h), wrong: all([h / (h % 2 ? 3 : 2), lcm(a, b), h * 2, b - a, h + 1]), working: `${h} is the largest number that divides both: ${a} = ${h} × ${a / h} and ${b} = ${h} × ${b / h}.` };
  }),
  ...make("JSS1", "LCM", "Factors and Multiples", "average", [[6, 8], [9, 12], [10, 15], [8, 14], [12, 18], [16, 20]], (a, b) => {
    const l = lcm(a, b);
    return { prompt: `Find the lowest common multiple (LCM) of ${a} and ${b}.`, answer: num(l), wrong: all([a * b, l * 2 === a * b ? l * 3 : l * 2, gcd(a, b), a + b]), working: `${l} is the smallest number that both divide: ${l} ÷ ${a} = ${l / a} and ${l} ÷ ${b} = ${l / b}.` };
  }),
  ...make("JSS1", "ADD", "Fractions", "average", [[1, 3, 1, 4], [2, 5, 1, 3], [1, 6, 3, 8], [1, 2, 2, 7], [3, 10, 1, 4], [2, 9, 1, 6]], (a, b, c, d) => {
    const l = lcm(b, d);
    return { prompt: `Simplify ${a}/${b} + ${c}/${d}.`, answer: frac(a * d + b * c, b * d), wrong: [frac(a + c, b + d), frac(a + c, l), frac(a * c, b * d), frac(a + c, b * d), frac(a * d + b * c + 1, b * d)], working: `The LCM of ${b} and ${d} is ${l}. ${(a * l) / b}/${l} + ${(c * l) / d}/${l} = ${frac(a * d + b * c, b * d)}.` };
  }),
  ...make("JSS1", "FOF", "Fractions", "simple", [[3, 4, 240], [2, 5, 350], [5, 8, 640], [2, 3, 450], [3, 7, 560], [4, 9, 720]], (a, b, c) => ({
    prompt: `Bola had ₦${c} and spent ${a}/${b} of it. How much did Bola spend?`, answer: naira((a * c) / b), wrong: allNaira([c / b, c - (a * c) / b, (a * c) / b + c / b / 2, c / a]), working: `${a}/${b} × ${c} = ${c / b} × ${a} = ${num((a * c) / b)}.`,
  })),
  ...make("JSS1", "PCT", "Percentages", "simple", [[15, 200], [30, 450], [25, 360], [12, 500], [45, 80], [60, 250]], (p, n) => ({
    prompt: `What is ${p}% of ${n}?`, answer: num((p * n) / 100), wrong: all([(p * n) / 10, n - (p * n) / 100, (p * n) / 1000, (p * n) / 100 + 10]), working: `${p}/100 × ${n} = ${num((p * n) / 100)}.`,
  })),
  ...make("JSS1", "TOP", "Percentages", "average", [[18, 24], [21, 35], [36, 40], [27, 60], [14, 56], [32, 50]], (a, b) => ({
    prompt: `Ada scored ${a} out of ${b} in a test. What percentage is this?`, answer: `${num((a / b) * 100)}%`, wrong: all([a, 100 - (a / b) * 100, (a / b) * 100 + 5, (a / b) * 100 - 10, b], "%"), working: `${a}/${b} × 100 = ${num((a / b) * 100)}%.`,
  })),
  ...make("JSS1", "BIN", "Number Bases", "average", [[13], [22], [19], [27], [30], [37]], (n) => ({
    prompt: `Write ${n} (base ten) as a number in base two.`, answer: inBase(n, 2), wrong: [n + 2, n - 1, n + 4, n + 1].map((wrong) => inBase(wrong, 2)), working: `Divide by 2 again and again, then read the remainders from the last to the first: ${inBase(n, 2)}.`,
  })),
  ...make("JSS1", "SIG", "Approximation", "average", [[48372, 2], [6748, 1], [30651, 3], [79518, 2], [5284, 2], [96470, 3]], (n, s) => {
    const step = 10 ** (String(n).length - s);
    const right = Math.round(n / step) * step;
    return { prompt: `Write ${num(n)} correct to ${s} significant figure${s > 1 ? "s" : ""}.`, answer: num(right), wrong: all([right === Math.floor(n / step) * step ? right + step : right - step, right / step, Math.round(n / (step / 10)) * (step / 10), right / 10]), working: `Keep the first ${s === 1 ? "digit" : `${s} digits`}, look at the next digit to decide whether to round up, and fill the other places with zeros.` };
  }),
  ...make("JSS1", "EQN", "Simple Equations", "simple", [[3, 5, 26], [4, -7, 21], [5, 8, 43], [7, -4, 38], [6, 9, 57], [2, -11, 15]], (a, b, c) => {
    const x = (c - b) / a;
    return { prompt: `Solve ${a}x${plus(b)} = ${c}.`, answer: `x = ${x}`, wrong: [(c + b) / a, c - b, x + 1, x - 2].map((wrong) => `x = ${frac(Math.round(wrong * a), a)}`), working: `${a}x = ${c}${plus(-b)} = ${c - b}, so x = ${c - b} ÷ ${a} = ${x}.` };
  }),
  ...make("JSS1", "SUB", "Algebra", "average", [[3, 4, 2, 5], [5, 2, 3, 4], [2, 6, 5, 3], [4, 5, 3, 2], [6, 3, 4, 7], [7, 4, 2, 6]], (p, a, q, b) => ({
    prompt: `If a = ${a} and b = ${b}, find the value of ${p}a + ${q}b.`, answer: num(p * a + q * b), wrong: all([p * b + q * a, (p + q) * (a + b), p + a + q + b, p * a + q + b]), working: `${p} × ${a} + ${q} × ${b} = ${p * a} + ${q * b} = ${p * a + q * b}.`,
  })),
  ...make("JSS1", "LIK", "Algebra", "simple", [[7, 3, 4, 5], [9, 2, 5, 6], [8, 5, 3, 1], [6, 4, 2, 7], [10, 7, 6, 2], [12, 1, 7, 8]], (a, b, c, d) => ({
    prompt: `Simplify ${a}x + ${b}y − ${c}x + ${d}y.`, answer: `${times(a - c, "x")}${plus(b + d, "y")}`, wrong: [`${times(a + c, "x")}${plus(b + d, "y")}`, `${a - c + b + d}xy`, `${times(a - c, "x")}${plus(b - d, "y")}`, `${times(a + c, "x")}${plus(d - b, "y")}`], working: `Collect like terms: ${a}x − ${c}x = ${times(a - c, "x")} and ${times(b, "y")} + ${times(d, "y")} = ${b + d}y.`,
  })),
  ...make("JSS1", "PER", "Perimeter and Area", "simple", [[12, 7], [15, 8], [20, 9], [14, 11], [25, 16], [18, 13]], (l, w) => ({
    prompt: `A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter?`, answer: `${2 * (l + w)} cm`, wrong: all([l * w, l + w, 2 * l + w, 2 * (l + w) + 4], " cm"), working: `Perimeter = 2(length + width) = 2 × ${l + w} = ${2 * (l + w)} cm.`,
  })),
  ...make("JSS1", "WID", "Perimeter and Area", "average", [[84, 12], [135, 15], [180, 20], [96, 16], [221, 17], [152, 19]], (a, l) => ({
    prompt: `The area of a rectangular plot is ${a} m² and its length is ${l} m. What is its width?`, answer: `${a / l} m`, wrong: all([a - l, a / l + 2, a / l - 1, a / 2 - l], " m"), working: `Width = area ÷ length = ${a} ÷ ${l} = ${a / l} m.`,
  })),
  ...make("JSS1", "VOL", "Volume", "average", [[8, 5, 4], [10, 6, 3], [12, 5, 7], [9, 8, 5], [15, 4, 6], [20, 10, 8]], (l, w, h) => ({
    prompt: `Find the volume of a box that is ${l} cm long, ${w} cm wide and ${h} cm high.`, answer: `${num(l * w * h)} cm³`, wrong: all([l + w + h, 2 * (l * w + w * h + l * h), l * w * h * 2, l * w + h], " cm³"), working: `Volume = length × width × height = ${l} × ${w} × ${h} = ${num(l * w * h)} cm³.`,
  })),
  ...make("JSS1", "PNT", "Geometry", "average", [[110, 95, 75], [130, 85, 60], [145, 70, 90], [120, 105, 55], [98, 112, 80], [150, 65, 50]], (a, b, c) => {
    const x = 360 - a - b - c;
    return { prompt: `Four angles meet at a point. Three of them are ${a}°, ${b}° and ${c}°. Find the fourth.`, answer: `${x}°`, wrong: all([Math.abs(180 - x), x + 10, x - 10, x + 20], "°"), working: `Angles at a point add up to 360°. 360 − (${a} + ${b} + ${c}) = ${x}°.` };
  }),
  ...make("JSS1", "MEA", "Everyday Statistics", "average", [[[4, 7, 9, 12, 8]], [[15, 11, 18, 20]], [[6, 10, 14, 9, 11]], [[21, 25, 17, 29]], [[3, 8, 5, 12, 7, 13]], [[30, 42, 36, 28, 39]]], (list) => {
    const mean = sum(list) / list.length;
    return { prompt: `Find the mean of ${list.join(", ")}.`, answer: num(mean), wrong: all([sum(list), ordered(list)[Math.floor(list.length / 2)], mean + 1, mean - 1, mean + 2]), working: `The sum is ${sum(list)}, and there are ${list.length} numbers. ${sum(list)} ÷ ${list.length} = ${num(mean)}.` };
  }),
  ...make("JSS1", "MED", "Everyday Statistics", "average", [[[9, 4, 12, 7, 15]], [[21, 13, 18, 30, 11]], [[6, 2, 9, 5, 14, 8, 3]], [[40, 28, 35, 51, 33]], [[17, 10, 25, 12, 19, 8, 22]], [[62, 58, 71, 49, 66]]], (list) => {
    const inOrder = ordered(list);
    const right = inOrder[(list.length - 1) / 2];
    return { prompt: `Find the median of ${list.join(", ")}.`, answer: num(right), wrong: all([list[(list.length - 1) / 2], ...inOrder.filter((value) => value !== right)]), working: `In order: ${inOrder.join(", ")}. The middle value is ${right}.` };
  }),
];

const jss2 = [
  ...make("JSS2", "SQR", "Whole Numbers and Standard Form", "challenging", [[72, 2], [108, 3], [180, 5], [150, 6], [252, 7], [98, 2]], (n, m) => ({
    prompt: `What is the smallest number by which ${n} must be multiplied to give a perfect square?`, answer: num(m), wrong: all([m * 2, m + 1, 3, 5, 10].filter((value) => !Number.isInteger(Math.sqrt(n * value)))), working: `${n} × ${m} = ${n * m} = ${Math.sqrt(n * m)}². In prime factors, each prime must appear an even number of times.`,
  })),
  ...make("JSS2", "STD", "Whole Numbers and Standard Form", "average", [[4.7, 5], [3.06, 4], [8.2, 6], [5.9, -3], [7.4, -4], [1.25, -2]], (a, p) => {
    const plain = p > 0 ? num(a * 10 ** p) : (a * 10 ** p).toFixed(String(a).length - 2 - p);
    const form = (front: number, power: number) => `${num(front)} × 10${up(power)}`;
    return { prompt: `Write ${plain} in standard form.`, answer: form(a, p), wrong: [form(a, -p), form(a, p + 1), form(a * 10, p), form(a, p - 1)], working: `The first number must be from 1 up to but not including 10. The point moves ${Math.abs(p)} places to the ${p > 0 ? "left" : "right"}, so the power is ${num(p)}.` };
  }),
  ...make("JSS2", "INT", "Transactions", "average", [[20000, 5, 3], [45000, 4, 2], [60000, 8, 4], [15000, 10, 3], [80000, 6, 5], [36000, 5, 2]], (p, r, t) => {
    const i = (p * r * t) / 100;
    return { prompt: `Find the simple interest on ${naira(p)} for ${t} years at ${r}% per year.`, answer: naira(i), wrong: allNaira([i / t, p + i, i * 10, i + i / t]), working: `I = PRT/100 = (${num(p)} × ${r} × ${t}) ÷ 100 = ${naira(i)}.` };
  }),
  ...make("JSS2", "PRO", "Transactions", "average", [[4000, 5000], [2500, 3000], [8000, 9200], [12000, 15000], [5000, 6750], [1600, 2000]], (c, s) => ({
    prompt: `A trader buys a bag for ${naira(c)} and sells it for ${naira(s)}. Find the percentage profit.`, answer: `${num(((s - c) / c) * 100)}%`, wrong: all([((s - c) / s) * 100, (c / s) * 100, ((s - c) / c) * 100 + 5, ((s - c) / c) * 50], "%"), working: `Profit = ${naira(s - c)}. ${num(s - c)}/${num(c)} × 100 = ${num(((s - c) / c) * 100)}%.`,
  })),
  ...make("JSS2", "DIS", "Transactions", "average", [[8000, 15], [12500, 20], [6400, 25], [15000, 12], [9000, 30], [24000, 5]], (m, d) => ({
    prompt: `A pair of shoes marked ${naira(m)} is sold at a discount of ${d}%. How much does a customer pay?`, answer: naira(m - (m * d) / 100), wrong: allNaira([(m * d) / 100, m + (m * d) / 100, m - d * 10, m - (m * d) / 200]), working: `Discount = ${d}% of ${num(m)} = ${naira((m * d) / 100)}. ${num(m)} − ${num((m * d) / 100)} = ${naira(m - (m * d) / 100)}.`,
  })),
  ...make("JSS2", "DIR", "Directed Numbers", "average", [[-7, -4, 3], [5, -6, 2], [-12, -5, 4], [9, -3, 5], [-20, -8, 2], [4, -9, 3]], (a, b, c) => ({
    prompt: `Work out ${num(a)} − (${num(b)}) × ${c}.`, answer: num(a - b * c), wrong: all([a + b * c, (a - b) * c, (a + b) * c, a - b + c, -(a - b * c)]), working: `Multiply first: (${num(b)}) × ${c} = ${num(b * c)}. Then ${num(a)} − (${num(b * c)}) = ${num(a)} + ${-b * c} = ${num(a - b * c)}.`,
  })),
  ...make("JSS2", "EXP", "Algebra", "average", [[3, 5], [4, 7], [2, 9], [6, 3], [8, 5], [1, 10]], (a, b) => ({
    prompt: `Expand and simplify (x + ${a})(x − ${b}).`, answer: `x²${plus(a - b, "x")}${plus(-a * b)}`, wrong: [`x²${plus(a + b, "x")}${plus(-a * b)}`, `x²${plus(b - a, "x")}${plus(-a * b)}`, `x²${plus(a - b, "x")}${plus(a * b)}`, `x²${plus(-a * b)}`], working: `x² − ${b}x + ${times(a, "x")} − ${a * b} = x²${plus(a - b, "x")} − ${a * b}.`,
  })),
  ...make("JSS2", "FAC", "Algebra", "average", [[6, 9, 3], [8, 12, 4], [10, 15, 5], [14, 21, 7], [12, 18, 6], [16, 24, 8]], (a, b, h) => ({
    prompt: `Factorise ${a}ab − ${b}b completely.`, answer: `${h}b(${a / h}a − ${b / h})`, wrong: [`${h}(${a / h}ab − ${b / h}b)`, `b(${a}a − ${b})`, `${h}b(${a / h}a − ${b / h}b)`, `${h}a(${a / h}b − ${b / h})`], working: `The highest common factor of the two terms is ${h}b.`,
  })),
  ...make("JSS2", "EQN", "Equations and Inequalities", "average", [[7, -5, 3, 11], [9, 4, 5, 28], [6, -7, 2, 13], [8, 3, 3, 28], [5, -9, 2, 6], [10, 1, 4, 25]], (a, b, c, d) => {
    const x = (d - b) / (a - c);
    return { prompt: `Solve ${a}x${plus(b)} = ${c}x${plus(d)}.`, answer: `x = ${num(x)}`, wrong: [(d + b) / (a - c), (d - b) / (a + c), x + 2, x - 1, x + 1].map((wrong) => `x = ${frac(Math.round(wrong * (a - c) * (a + c)), (a - c) * (a + c))}`), working: `${a}x − ${c}x = ${d}${plus(-b)}, so ${a - c}x = ${d - b} and x = ${num(x)}.` };
  }),
  ...make("JSS2", "INE", "Equations and Inequalities", "average", [[4, 3, 19], [3, -8, 13], [5, 6, 41], [2, -9, 7], [6, 5, 47], [7, -10, 32]], (a, b, c) => {
    const x = (c - b) / a;
    return { prompt: `Solve the inequality ${a}x${plus(b)} > ${c}.`, answer: `x > ${x}`, wrong: [`x < ${x}`, `x > ${c - b}`, `x > ${x + 1}`, `x < ${c - b}`], working: `${a}x > ${c - b}. Dividing by a positive number keeps the sign, so x > ${x}.` };
  }),
  ...make("JSS2", "TRI", "Geometry", "simple", [[48, 65], [72, 39], [55, 80], [34, 101], [90, 27], [61, 58]], (a, b) => ({
    prompt: `Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`, answer: `${180 - a - b}°`, wrong: all([360 - a - b, a + b, 90 - Math.abs(a - b), 190 - a - b, 170 - a - b], "°"), working: `The angles of a triangle add up to 180°. 180 − ${a} − ${b} = ${180 - a - b}°.`,
  })),
  ...make("JSS2", "POL", "Geometry", "average", [[5], [6], [8], [9], [10], [12]], (n) => ({
    prompt: `What is the sum of the interior angles of a polygon with ${n} sides?`, answer: `${num((n - 2) * 180)}°`, wrong: all([n * 180, (n - 1) * 180, (n - 3) * 180, 360], "°"), working: `(n − 2) × 180° = ${n - 2} × 180° = ${num((n - 2) * 180)}°.`,
  })),
  ...make("JSS2", "CIR", "Mensuration", "average", [[7], [14], [21], [28], [35], [42]], (r) => ({
    prompt: `Find the circumference of a circle of radius ${r} cm. [Take π = 22/7]`, answer: `${(44 * r) / 7} cm`, wrong: all([(22 * r) / 7, (22 * r * r) / 7, (88 * r) / 7, (44 * r) / 7 + 2 * r], " cm"), working: `C = 2πr = 2 × 22/7 × ${r} = ${(44 * r) / 7} cm.`,
  })),
  ...make("JSS2", "CYL", "Mensuration", "challenging", [[7, 10], [14, 5], [7, 6], [21, 10], [7, 15], [14, 12]], (r, h) => ({
    prompt: `Find the volume of a cylinder of radius ${r} cm and height ${h} cm. [Take π = 22/7]`, answer: `${num((22 * r * r * h) / 7)} cm³`, wrong: all([(44 * r * h) / 7, (22 * r * h) / 7, (22 * r * r * h) / 21, (88 * r * r * h) / 7], " cm³"), working: `V = πr²h = 22/7 × ${r}² × ${h} = ${num((22 * r * r * h) / 7)} cm³.`,
  })),
  ...make("JSS2", "SPD", "Rates and Speed", "average", [[180, 3], [240, 4], [135, 1.5], [350, 5], [200, 2.5], [420, 6]], (d, t) => ({
    prompt: `A bus travels ${d} km in ${t} hours. What is its average speed?`, answer: `${d / t} km/h`, wrong: all([d * t, d / t + 10, d - t, d / t - 5], " km/h"), working: `Speed = distance ÷ time = ${d} ÷ ${t} = ${d / t} km/h.`,
  })),
  ...make("JSS2", "PRB", "Data and Probability", "simple", [[5, 3, 4], [6, 4, 8], [7, 5, 3], [2, 9, 5], [8, 6, 10], [4, 11, 6]], (r, b, g) => {
    const t = r + b + g;
    return { prompt: `A bag holds ${r} red, ${b} blue and ${g} green balls. One ball is picked at random. What is the probability that it is red?`, answer: frac(r, t), wrong: [frac(r, b + g), frac(t - r, t), frac(1, t), frac(b, t), frac(1, 3)], working: `There are ${t} balls, and ${r} are red: ${r}/${t}${frac(r, t) === `${r}/${t}` ? "" : ` = ${frac(r, t)}`}.` };
  }),
  ...make("JSS2", "MIS", "Data and Probability", "challenging", [[5, 8, [6, 9, 7, 10]], [4, 12, [10, 15, 9]], [5, 14, [11, 16, 13, 12]], [4, 20, [18, 25, 16]], [6, 7, [5, 9, 6, 4, 8]], [5, 30, [28, 33, 25, 36]]], (n, mean, list) => {
    const x = n * mean - sum(list);
    return { prompt: `The mean of ${n} numbers is ${mean}. ${list.length === 3 ? "Three" : list.length === 4 ? "Four" : "Five"} of them are ${list.join(", ")}. Find the other number.`, answer: num(x), wrong: all([mean, sum(list) / list.length, x + 2, x - 3, x + 1]), working: `The total is ${n} × ${mean} = ${n * mean}. ${n * mean} − ${sum(list)} = ${x}.` };
  }),
  ...make("JSS2", "SCL", "Scale Drawing", "average", [[6, 50000], [8, 25000], [4.5, 200000], [12, 10000], [5, 100000], [7, 20000]], (d, s) => ({
    prompt: `On a map drawn to a scale of 1 : ${num(s)}, two villages are ${d} cm apart. What is the real distance between them?`, answer: `${num((d * s) / 100000)} km`, wrong: all([(d * s) / 1000000, (d * s) / 10000, s / 100000 + d, (d * s) / 50000], " km"), working: `${d} × ${num(s)} = ${num(d * s)} cm. There are 100,000 cm in a kilometre, so this is ${num((d * s) / 100000)} km.`,
  })),
];

const jss3 = [
  ...make("JSS3", "BAD", "Binary Numbers", "average", [[13, 7], [11, 6], [21, 10], [14, 9], [27, 5], [19, 12]], (a, b) => ({
    prompt: `Calculate ${inBase(a, 2)} + ${inBase(b, 2)}.`, answer: inBase(a + b, 2), wrong: [inBase(a + b + 2, 2), inBase(a + b - 1, 2), num(Number(a.toString(2)) + Number(b.toString(2))).replaceAll(",", "") + down(2), inBase(a + b + 1, 2), inBase(a + b + 4, 2)], working: `In base ten this is ${a} + ${b} = ${a + b}, which is ${inBase(a + b, 2)}. In base two, 1 + 1 = 10, so write 0 and carry 1.`,
  })),
  ...make("JSS3", "BMU", "Binary Numbers", "challenging", [[5, 3], [6, 5], [7, 3], [9, 6], [11, 5], [13, 3]], (a, b) => ({
    prompt: `Calculate ${inBase(a, 2)} × ${inBase(b, 2)}.`, answer: inBase(a * b, 2), wrong: [inBase(a + b, 2), inBase(a * b + 2, 2), inBase(a * b - 1, 2), inBase(a * b + 4, 2)], working: `In base ten this is ${a} × ${b} = ${a * b}, which is ${inBase(a * b, 2)}.`,
  })),
  ...make("JSS3", "INV", "Variation and Rates", "average", [[6, 10, 4], [8, 15, 12], [9, 8, 6], [5, 12, 10], [12, 7, 14], [10, 9, 15]], (m, d, n) => ({
    prompt: `${m} workers can clear a farm in ${d} days. How long would ${n} workers take at the same rate?`, answer: `${(m * d) / n} days`, wrong: all([(n * d) / m, d + (m - n), (m * d) / n + 2, m * d, (m * d) / n - 1], " days"), working: `The job needs ${m} × ${d} = ${m * d} days of work by one person. ${m * d} ÷ ${n} = ${(m * d) / n} days.`,
  })),
  ...make("JSS3", "DRP", "Variation and Rates", "simple", [[5, 1750, 8], [6, 2700, 10], [4, 1400, 9], [7, 2450, 12], [3, 1350, 5], [8, 3600, 11]], (a, c, b) => ({
    prompt: `${a} loaves of bread cost ${naira(c)}. What do ${b} loaves cost at the same price?`, answer: naira((c / a) * b), wrong: allNaira([(c / a) * (b + 1), c + b * 100, (c / a) * (b - a), (c * a) / b]), working: `One loaf costs ${num(c)} ÷ ${a} = ${naira(c / a)}. ${b} × ${num(c / a)} = ${naira((c / a) * b)}.`,
  })),
  ...make("JSS3", "CIN", "Compound Interest", "challenging", [[20000, 10], [50000, 5], [40000, 20], [80000, 10], [10000, 15], [60000, 5]], (p, r) => {
    const i = p * ((1 + r / 100) ** 2 - 1);
    return { prompt: `Find the compound interest on ${naira(p)} for 2 years at ${r}% per year.`, answer: naira(i), wrong: allNaira([(2 * p * r) / 100, p + i, (p * r) / 100, i + (p * r) / 100]), working: `Year 1: ${naira((p * r) / 100)}. Year 2: ${r}% of ${num(p * (1 + r / 100))} = ${naira((p * (1 + r / 100) * r) / 100)}. Total ${naira(i)}.` };
  }),
  ...make("JSS3", "FAC", "Factorisation", "average", [[3, 4], [2, 7], [-5, 2], [6, -4], [-3, -8], [9, -1]], (a, b) => {
    const pair = (p: number, q: number) => `(x${plus(p)})(x${plus(q)})`;
    return { prompt: `Factorise x²${plus(a + b, "x")}${plus(a * b)}.`, answer: pair(a, b), wrong: [pair(-a, -b), pair(-a, b), pair(a, -b), pair(a * b, 1)], working: `Find two numbers that multiply to give ${num(a * b)} and add to give ${num(a + b)}: they are ${num(a)} and ${num(b)}.` };
  }),
  ...make("JSS3", "SIM", "Equations", "challenging", [[2, 1, 4, 3], [3, 2, 5, 1], [2, 3, 1, 4], [4, 1, 3, 2], [3, 1, 2, 6], [5, 2, 3, 4]], (a, b, x, y) => ({
    prompt: `Solve the simultaneous equations ${a}x + ${times(b, "y")} = ${a * x + b * y} and x − y = ${num(x - y)}.`, answer: `x = ${x}, y = ${y}`, wrong: [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y + 1}`, `x = ${x - 1}, y = ${y - 1}`, `x = ${x + 1}, y = ${y}`], working: `From the second equation, x = y${plus(x - y)}. Put this in the first: ${a}(y${plus(x - y)}) + ${times(b, "y")} = ${a * x + b * y}, which gives y = ${y} and then x = ${x}.`,
  })),
  ...make("JSS3", "FEQ", "Equations", "challenging", [[3, 4, 14], [2, 5, 21], [4, 6, 10], [3, 5, 16], [2, 3, 15], [6, 9, 10]], (a, b, c) => {
    const l = lcm(a, b), k = l / a + l / b, x = (c * l) / k;
    return { prompt: `Solve x/${a} + x/${b} = ${c}.`, answer: `x = ${num(x)}`, wrong: [c * (a + b), (c * (a + b)) / 2, x + l, x / 2, x - 2].map((wrong) => `x = ${num(wrong)}`), working: `Multiply through by ${l}: ${l / a}x + ${l / b}x = ${c * l}, so ${k}x = ${c * l} and x = ${num(x)}.` };
  }),
  ...make("JSS3", "PYT", "Similar Shapes and Trigonometry", "average", [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [12, 16, 20]], (a, b, c) => ({
    prompt: `A ladder ${c} m long leans against a wall. Its foot is ${a} m from the wall. How high up the wall does it reach?`, answer: `${b} m`, wrong: all([c - a, c + a, b + 1, b - 1, b + 2], " m"), working: `By Pythagoras, h² = ${c}² − ${a}² = ${c * c - a * a}, so h = ${b} m.`,
  })),
  ...make("JSS3", "TRG", "Similar Shapes and Trigonometry", "average", [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37]], (a, b, c) => ({
    prompt: `In a right-angled triangle, the side opposite angle θ is ${a} cm and the side next to it is ${b} cm. The hypotenuse is ${c} cm. What is cos θ?`, answer: `${b}/${c}`, wrong: [`${a}/${c}`, `${a}/${b}`, `${c}/${b}`, `${b}/${a}`], working: `cos θ = adjacent ÷ hypotenuse = ${b}/${c}.`,
  })),
  ...make("JSS3", "SIL", "Similar Shapes and Trigonometry", "average", [[4, 6, 10], [5, 8, 15], [3, 7, 12], [6, 9, 14], [8, 10, 12], [2, 5, 18]], (a, b, c) => ({
    prompt: `Two triangles are similar. Two sides of the smaller are ${a} cm and ${c} cm. The side of the larger that matches the ${a} cm side is ${b} cm. How long is the side that matches the ${c} cm side?`, answer: `${num((c * b) / a)} cm`, wrong: all([c + b - a, (c * a) / b, (c * b) / a + 2, (a * b) / 2, (c * b) / a - 3], " cm"), working: `The scale factor is ${b}/${a}. ${c} × ${b}/${a} = ${num((c * b) / a)} cm.`,
  })),
  ...make("JSS3", "TRA", "Area", "average", [[8, 12, 5], [6, 14, 9], [10, 16, 7], [9, 15, 8], [7, 13, 6], [11, 19, 10]], (a, b, h) => ({
    prompt: `The parallel sides of a trapezium are ${a} cm and ${b} cm, and the distance between them is ${h} cm. Find its area.`, answer: `${((a + b) * h) / 2} cm²`, wrong: all([(a + b) * h, a * b, (a * b * h) / 2, a * h, b * h], " cm²"), working: `Area = ½(a + b)h = ½ × ${a + b} × ${h} = ${((a + b) * h) / 2} cm².`,
  })),
  ...make("JSS3", "CAR", "Area", "average", [[7], [14], [21], [28], [3.5], [35]], (r) => ({
    prompt: `Find the area of a circle of diameter ${2 * r} cm. [Take π = 22/7]`, answer: `${num((22 * r * r) / 7)} cm²`, wrong: all([(88 * r * r) / 7, (44 * r) / 7, (22 * r) / 7, (44 * r * r) / 7], " cm²"), working: `The radius is ${r} cm. πr² = 22/7 × ${r}² = ${num((22 * r * r) / 7)} cm².`,
  })),
  ...make("JSS3", "FRQ", "Statistics", "challenging", [[[1, 2, 3, 4], [4, 6, 7, 3]], [[0, 1, 2, 3], [5, 8, 4, 3]], [[2, 3, 4, 5], [3, 5, 8, 4]], [[1, 2, 3, 4], [6, 5, 5, 4]], [[5, 6, 7, 8], [2, 7, 7, 4]], [[0, 1, 2, 3], [2, 6, 7, 5]]], (values, counts) => {
    const n = sum(counts), total = sum(values.map((value, index) => value * counts[index]));
    return { prompt: `The marks of ${n} pupils in a quiz were: ${values.map((value, index) => `mark ${value}, ${counts[index]} pupils`).join("; ")}. Find the mean mark.`, answer: num(total / n), wrong: all([sum(values) / values.length, total / values.length, n / values.length, total / n + 0.5, total / n - 0.3]), working: `Multiply each mark by its number of pupils and add: ${total}. ${total} ÷ ${n} = ${num(total / n)}.` };
  }),
  ...make("JSS3", "GRD", "Straight-line Graphs", "average", [[2, 3], [3, -4], [-2, 5], [4, -1], [-3, 7], [5, 2]], (m, c) => ({
    prompt: `Which point lies on the line y = ${m < 0 ? "−" : ""}${Math.abs(m)}x${plus(c)}?`, answer: `(2, ${num(2 * m + c)})`, wrong: [`(2, ${num(2 * m - c)})`, `(${num(2 * m + c)}, 2)`, `(2, ${num(m + c)})`, `(1, ${num(m + c + 1)})`].filter((point) => { const [x, y] = point.replaceAll("−", "-").slice(1, -1).split(", ").map(Number); return y !== m * x + c; }), working: `When x = 2, y = ${num(m)} × 2${plus(c)} = ${num(2 * m + c)}.`,
  })),
];

const ss1 = [
  ...make("SS1", "BTE", "Number Bases", "average", [["243", 5], ["157", 8], ["312", 4], ["1021", 3], ["346", 7], ["425", 6]], (digits, base) => {
    const value = parseInt(digits, base);
    return { prompt: `Convert ${digits}${down(base)} to base ten.`, answer: num(value), wrong: all([value + base, value - 1, sum([...digits].map(Number)) * base, value + 2 * base]), working: `${[...digits].map((digit, index) => `${digit} × ${base}${up(digits.length - 1 - index)}`).join(" + ")} = ${value}.` };
  }),
  ...make("SS1", "MOD", "Modular Arithmetic", "average", [[17, 9, 5], [23, 18, 7], [35, 16, 6], [44, 27, 8], [29, 38, 9], [50, 13, 4]], (a, b, m) => ({
    prompt: `Find the value of ${a} + ${b} in modulo ${m}.`, answer: num((a + b) % m), wrong: all(Array.from({ length: m }, (_, index) => ((a + b) % m) + index + 1).map((value) => value % m)), working: `${a} + ${b} = ${a + b}, and ${a + b} ÷ ${m} leaves a remainder of ${(a + b) % m}.`,
  })),
  ...make("SS1", "IND", "Indices", "average", [[8, 2, 3], [27, 2, 3], [16, 3, 4], [32, 3, 5], [81, 3, 4], [125, 2, 3]], (b, p, q) => {
    const root = Math.round(b ** (1 / q));
    return { prompt: `Evaluate ${b}^(${p}/${q}).`, answer: num(root ** p), wrong: all([(b * p) / q, root * p, root, root ** (p + 1), root ** p + root]), working: `The ${q === 3 ? "cube" : q === 4 ? "fourth" : "fifth"} root of ${b} is ${root}, and ${root}${up(p)} = ${root ** p}.` };
  }),
  ...make("SS1", "INQ", "Indices", "challenging", [[2, 1, 32], [3, -1, 27], [5, 2, 125], [2, -3, 16], [3, 2, 243], [4, -2, 64]], (b, k, n) => {
    const x = Math.round(Math.log(n) / Math.log(b)) - k;
    return { prompt: `Solve ${b}^(x${plus(k)}) = ${n}.`, answer: `x = ${x}`, wrong: [x + k, x + 2 * k, n / b, x + 1, x - 1].map((wrong) => `x = ${num(wrong)}`), working: `${n} = ${b}${up(x + k)}, so x${plus(k)} = ${x + k} and x = ${x}.` };
  }),
  ...make("SS1", "LOG", "Logarithms", "average", [[2, 4, 16], [6, 9, 24], [2, 8, 32], [10, 4, 25], [12, 3, 48], [6, 4, 9]], (b, p, q) => {
    const x = Math.round(Math.log(p * q) / Math.log(b));
    return { prompt: `Simplify log${down(b)}${p} + log${down(b)}${q}.`, answer: num(x), wrong: all([p + q, x + 1, x - 1, p * q, x * 2]), working: `log${down(b)}(${p} × ${q}) = log${down(b)}${p * q} = ${x}, because ${b}${up(x)} = ${p * q}.` };
  }),
  ...make("SS1", "SET", "Sets", "average", [[40, 25, 20, 3], [50, 32, 24, 6], [60, 35, 30, 5], [45, 28, 21, 4], [80, 52, 40, 8], [36, 20, 18, 2]], (n, a, b, none) => {
    const both = a + b + none - n;
    return { prompt: `In a class of ${n} students, ${a} play football, ${b} play volleyball and ${none} play neither. How many play both?`, answer: num(both), wrong: all([a + b - n, a - both, b - both, n - a, both + 2]), working: `${n} − ${none} = ${n - none} play at least one game. ${a} + ${b} − ${n - none} = ${both}.` };
  }),
  ...make("SS1", "QUA", "Quadratic Equations", "average", [[3, 5], [-2, 7], [4, -6], [-1, -8], [2, 9], [-5, 3]], (p, q) => ({
    prompt: `Solve x²${plus(-(p + q), "x")}${plus(p * q)} = 0.`, answer: `x = ${num(p)} or ${num(q)}`, wrong: [[-p, -q], [-p, q], [p, -q], [p + q, p * q]].map(([a, b]) => `x = ${num(a)} or ${num(b)}`), working: `The left side is (x${plus(-p)})(x${plus(-q)}), so x = ${num(p)} or x = ${num(q)}.`,
  })),
  ...make("SS1", "ARC", "Mensuration", "average", [[90, 14], [60, 21], [120, 21], [45, 28], [72, 35], [30, 42]], (angle, r) => {
    const arc = (angle / 360) * (44 / 7) * r;
    return { prompt: `An arc of a circle of radius ${r} cm subtends an angle of ${angle}° at the centre. Find the length of the arc. [Take π = 22/7]`, answer: `${num(arc)} cm`, wrong: all([(arc * r) / 2, arc + 2 * r, arc / 2, arc * 2], " cm"), working: `Arc = θ/360 × 2πr = ${angle}/360 × 2 × 22/7 × ${r} = ${num(arc)} cm.` };
  }),
  ...make("SS1", "SEC", "Mensuration", "average", [[90, 14], [60, 21], [120, 21], [45, 28], [72, 35], [40, 21]], (angle, r) => {
    const area = (angle / 360) * (22 / 7) * r * r;
    return { prompt: `Find the area of a sector of a circle of radius ${r} cm if the angle at the centre is ${angle}°. [Take π = 22/7]`, answer: `${num(area)} cm²`, wrong: all([(area * 2) / r, area * 2, area / 2, area + r * r], " cm²"), working: `Area = θ/360 × πr² = ${angle}/360 × 22/7 × ${r}² = ${num(area)} cm².` };
  }),
  ...make("SS1", "CON", "Mensuration", "challenging", [[7, 12], [14, 9], [21, 10], [7, 15], [14, 6], [3.5, 12]], (r, h) => {
    const v = ((22 / 7) * r * r * h) / 3;
    return { prompt: `Find the volume of a cone of base radius ${r} cm and height ${h} cm. [Take π = 22/7]`, answer: `${num(v)} cm³`, wrong: all([v * 3, v / 2, (22 / 7) * r * h, v * 2], " cm³"), working: `V = ⅓πr²h = ⅓ × 22/7 × ${r}² × ${h} = ${num(v)} cm³.` };
  }),
  ...make("SS1", "TAN", "Trigonometry", "average", [[20, 30], [15, 60], [24, 30], [12, 60], [36, 30], [18, 60]], (d, angle) => {
    const thirty = angle === 30;
    return { prompt: `From a point ${d} m from the foot of a tree on level ground, the angle of elevation of the top is ${angle}°. How tall is the tree? Leave your answer in surd form.`, answer: thirty ? `${frac(d, 3)}√3 m`.replace(/^(\d+)\/3√3/, "$1√3/3") : `${d}√3 m`, wrong: thirty ? [`${d}√3 m`, `${d / 2} m`, `${d / 2}√3 m`, `${d}√2 m`] : [`${frac(d, 3)}√3 m`, `${d / 2} m`, `${d / 2}√3 m`, `${d}√2 m`], working: `h = ${d} tan ${angle}° = ${d} × ${thirty ? "√3/3" : "√3"}.` };
  }),
  ...make("SS1", "PCH", "Percentages", "challenging", [[6000, 20, 10], [8000, 25, 20], [5000, 10, 10], [12000, 15, 20], [20000, 30, 10], [4000, 50, 20]], (p, rise, fall) => {
    const end = p * (1 + rise / 100) * (1 - fall / 100);
    return { prompt: `The price of a radio is ${naira(p)}. It goes up by ${rise}% and then comes down by ${fall}%. What is the final price?`, answer: naira(end), wrong: allNaira([p * (1 + (rise - fall) / 100), p * (1 + rise / 100), p * (1 - fall / 100), end - p * 0.05]), working: `After the rise: ${naira(p * (1 + rise / 100))}. Then ${100 - fall}% of this is ${naira(end)}.` };
  }),
  ...make("SS1", "RAT", "Ratio & Proportion", "average", [[2, 3, 4, 45000], [1, 2, 5, 64000], [3, 4, 5, 60000], [2, 5, 3, 80000], [4, 1, 3, 32000], [5, 6, 7, 90000]], (a, b, c, total) => {
    const part = total / (a + b + c), big = Math.max(a, b, c);
    return { prompt: `${naira(total)} is shared among three people in the ratio ${a} : ${b} : ${c}. What is the largest share?`, answer: naira(part * big), wrong: allNaira([part * Math.min(a, b, c), part * (a + b + c - big - Math.min(a, b, c)), total / 3, part * (big + 1), total - part * big]), working: `There are ${a + b + c} parts, each worth ${naira(part)}. ${big} × ${num(part)} = ${naira(part * big)}.` };
  }),
];

const ss2 = [
  ...make("SS2", "APN", "Sequences and Series", "average", [[3, 4, 20], [7, 5, 15], [10, -3, 12], [2, 6, 25], [-5, 4, 18], [50, -4, 10]], (a, d, n) => ({
    prompt: `The first term of an arithmetic progression is ${num(a)} and the common difference is ${num(d)}. Find the ${n}th term.`, answer: num(a + (n - 1) * d), wrong: all([a + n * d, a * d + n, (a + d) * (n - 1), a + (n - 2) * d]), working: `a + (n − 1)d = ${num(a)} + ${n - 1} × ${d < 0 ? `(${num(d)})` : d} = ${num(a + (n - 1) * d)}.`,
  })),
  ...make("SS2", "APS", "Sequences and Series", "challenging", [[2, 3, 10], [5, 4, 12], [1, 6, 15], [4, 5, 20], [8, 2, 16], [3, 7, 14]], (a, d, n) => {
    const s = (n / 2) * (2 * a + (n - 1) * d);
    return { prompt: `Find the sum of the first ${n} terms of the arithmetic progression ${a}, ${a + d}, ${a + 2 * d}, …`, answer: num(s), wrong: all([n * (2 * a + (n - 1) * d), a + (n - 1) * d, (n / 2) * (2 * a + n * d), (n / 2) * (a + (n - 1) * d)]), working: `S = n/2 [2a + (n − 1)d] = ${n / 2} × (${2 * a} + ${(n - 1) * d}) = ${num(s)}.` };
  }),
  ...make("SS2", "GPN", "Sequences and Series", "average", [[3, 2, 6], [2, 3, 5], [5, 2, 7], [4, 3, 4], [1, 4, 5], [6, 2, 8]], (a, r, n) => ({
    prompt: `Find the ${n}th term of the geometric progression ${a}, ${a * r}, ${a * r * r}, …`, answer: num(a * r ** (n - 1)), wrong: all([a * r ** n, a * r ** (n - 2), a + (n - 1) * r, (a * r) * (n - 1)]), working: `arⁿ⁻¹ = ${a} × ${r}${up(n - 1)} = ${num(a * r ** (n - 1))}.`,
  })),
  ...make("SS2", "PER", "Approximation and Error", "average", [[20, 21], [50, 48], [40, 42], [25, 24], [80, 86], [12.5, 13]], (real, got) => {
    const e = (Math.abs(got - real) / real) * 100;
    return { prompt: `The true length of a rod is ${real} cm. A student measures it as ${got} cm. Find the percentage error.`, answer: `${num(e)}%`, wrong: all([(Math.abs(got - real) / got) * 100, Math.abs(got - real), e * 2, e / 2, e + 1], "%"), working: `Error = ${num(Math.abs(got - real))} cm. ${num(Math.abs(got - real))}/${real} × 100 = ${num(e)}%.` };
  }),
  ...make("SS2", "GRA", "Coordinate Geometry", "average", [[1, 2, 4, 11], [-2, 3, 4, 15], [0, 5, 6, -7], [3, -1, 7, 11], [-4, 6, 1, -9], [2, 8, 5, 14]], (a, b, c, d) => ({
    prompt: `Find the gradient of the line joining (${num(a)}, ${num(b)}) and (${num(c)}, ${num(d)}).`, answer: frac(d - b, c - a), wrong: [frac(c - a, d - b), frac(b - d, c - a), frac(d + b, c + a), frac(d - b, c - a + 1)], working: `Gradient = (${num(d)} − ${b < 0 ? `(${num(b)})` : b}) ÷ (${num(c)} − ${a < 0 ? `(${num(a)})` : a}) = ${num(d - b)} ÷ ${c - a} = ${frac(d - b, c - a)}.`,
  })),
  ...make("SS2", "MID", "Coordinate Geometry", "simple", [[2, 5, 8, 11], [-4, 3, 6, 9], [1, -7, 5, 3], [-6, -2, 4, 8], [3, 10, 9, -4], [0, -5, 12, 7]], (a, b, c, d) => {
    const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
    return { prompt: `Find the midpoint of the line joining ${point(a, b)} and ${point(c, d)}.`, answer: point((a + c) / 2, (b + d) / 2), wrong: [point((c - a) / 2, (d - b) / 2), point(a + c, b + d), point((b + d) / 2, (a + c) / 2), point(c - a, d - b)], working: `Take the mean of the x values and the mean of the y values.` };
  }),
  ...make("SS2", "SIN", "Sine and Cosine Rules", "average", [[8, 45], [10, 60], [15, 45], [12, 60], [9, 45], [20, 60]], (a, angle) => {
    const [right, other, sine] = angle === 45 ? ["√2", "√3", "√2/2"] : ["√3", "√2", "√3/2"];
    return { prompt: `In triangle ABC, a = ${a} cm, angle A = 30° and angle B = ${angle}°. Find b.`, answer: `${a}${right} cm`, wrong: [`${a}${other} cm`, `${2 * a} cm`, `${a / 2} cm`], working: `b/sin B = a/sin A, so b = ${a} × sin ${angle}° ÷ sin 30° = ${a} × ${sine} ÷ ½ = ${a}${right} cm.` };
  }),
  ...make("SS2", "COS", "Sine and Cosine Rules", "challenging", [[5, 8, 7], [3, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]], (b, c, a) => ({
    prompt: `In triangle ABC, b = ${b} cm, c = ${c} cm and angle A = 60°. Find a.`, answer: `${a} cm`, wrong: all([a + 2, c - b === a ? a + 1 : c - b, b + c, a - 2, a + 1], " cm"), working: `a² = b² + c² − 2bc cos A = ${b * b} + ${c * c} − 2 × ${b} × ${c} × ½ = ${a * a}, so a = ${a} cm.`,
  })),
  ...make("SS2", "BEA", "Bearings", "average", [[65], [130], [215], [48], [300], [152]], (b) => {
    const three = (angle: number) => `${String(((angle % 360) + 360) % 360).padStart(3, "0")}°`;
    return { prompt: `The bearing of town Q from town P is ${three(b)}. What is the bearing of P from Q?`, answer: three(b + 180), wrong: [360 - b, b + 90, b, b + 200, 180 - b].map(three), working: `The way back is the opposite direction: ${b} ${b < 180 ? "+" : "−"} 180 = ${three(b + 180)}.` };
  }),
  ...make("SS2", "TWO", "Probability", "challenging", [[5, 4], [6, 3], [4, 8], [7, 5], [3, 7], [8, 2]], (r, b) => {
    const t = r + b;
    return { prompt: `A box holds ${r} red pens and ${b} blue pens. Two pens are taken out one after the other without replacement. What is the probability that both are red?`, answer: frac(r * (r - 1), t * (t - 1)), wrong: [frac(r * r, t * t), frac(2 * r, t + r), frac(b * (b - 1), t * (t - 1)), frac(r, t), frac(r * b, t * (t - 1))], working: `${r}/${t} × ${r - 1}/${t - 1} = ${frac(r * (r - 1), t * (t - 1))}.` };
  }),
  ...make("SS2", "IDP", "Probability", "average", [[2, 3, 3, 4], [1, 2, 2, 5], [3, 5, 1, 3], [4, 5, 5, 8], [1, 4, 2, 3], [5, 6, 3, 5]], (a, b, c, d) => ({
    prompt: `The probability that Musa passes a test is ${a}/${b}, and the probability that Ngozi passes is ${c}/${d}. The results are independent. What is the probability that both pass?`, answer: frac(a * c, b * d), wrong: [frac(a + c, b + d), frac((b - a) * (d - c), b * d), frac(a * (d - c), b * d), frac(c * (b - a), b * d), frac(1, b * d)], working: `Multiply the probabilities: ${a}/${b} × ${c}/${d} = ${frac(a * c, b * d)}.`,
  })),
  ...make("SS2", "STD", "Statistics", "challenging", [[[2, 4, 6, 8, 10], 8], [[1, 3, 5, 7, 9, 11], 35 / 3], [[4, 4, 6, 10], 6], [[3, 5, 7, 9], 5], [[1, 2, 3, 4, 5], 2], [[5, 8, 11, 14, 17], 18]], (list, v) => {
    const mean = sum(list) / list.length;
    const root = (value: number) => (Number.isInteger(value) ? (Number.isInteger(Math.sqrt(value)) ? num(Math.sqrt(value)) : `√${value}`) : `√(${frac(Math.round(value * list.length), list.length)})`);
    return { prompt: `Find the standard deviation of ${list.join(", ")}. Leave a square root in your answer if there is one.`, answer: root(v), wrong: [num(v), root(v * list.length), num(mean), root(v + 1), num(mean + 1)], working: `The mean is ${num(mean)}. The squares of the differences from it add up to ${Math.round(v * list.length)}. Divide by ${list.length} and take the square root.` };
  }),
  ...make("SS2", "CHO", "Logic and Circle Theorems", "average", [[13, 24, 5], [10, 16, 6], [17, 30, 8], [25, 48, 7], [15, 24, 9], [5, 8, 3]], (r, chord, d) => ({
    prompt: `A chord of a circle of radius ${r} cm is ${chord} cm long. How far is it from the centre?`, answer: `${d} cm`, wrong: all([chord - r, chord / 2, r - chord / 2, d + 2, d + 1, r - 1], " cm").filter((option) => !option.startsWith("−")), working: `Half the chord is ${chord / 2} cm. d² = ${r}² − ${chord / 2}² = ${d * d}, so d = ${d} cm.`,
  })),
  ...make("SS2", "CYC", "Logic and Circle Theorems", "simple", [[75], [68], [112], [84], [97], [123]], (a) => ({
    prompt: `PQRS is a cyclic quadrilateral. If angle P is ${a}°, what is angle R?`, answer: `${180 - a}°`, wrong: all([a, 360 - a, Math.abs(90 - a), 190 - a, 2 * a], "°"), working: `Opposite angles of a cyclic quadrilateral add up to 180°. 180 − ${a} = ${180 - a}°.`,
  })),
  ...make("SS2", "VAR", "Variation", "average", [[2, 12, 5], [3, 18, 4], [2, 20, 6], [4, 48, 3], [5, 50, 2], [3, 45, 5]], (x, y, z) => ({
    prompt: `y varies directly as the square of x. If y = ${y} when x = ${x}, find y when x = ${z}.`, answer: num((y / (x * x)) * z * z), wrong: all([(y / x) * z, (y / (x * x)) * z, y + z * z, (y * x * x) / (z * z)]), working: `y = kx², so k = ${y} ÷ ${x * x} = ${num(y / (x * x))}. Then y = ${num(y / (x * x))} × ${z * z} = ${num((y / (x * x)) * z * z)}.`,
  })),
  ...make("SS2", "JOI", "Variation", "challenging", [[6, 2, 3, 8, 4], [10, 5, 2, 6, 3], [12, 4, 3, 5, 2], [8, 6, 3, 9, 6], [15, 3, 2, 8, 5], [14, 4, 2, 6, 7]], (p, q, r, s, t) => {
    const k = (p * r) / q;
    return { prompt: `P varies directly as Q and inversely as R. P = ${p} when Q = ${q} and R = ${r}. Find P when Q = ${s} and R = ${t}.`, answer: num((k * s) / t), wrong: all([k * s * t, (k * t) / s, k, (p * s) / t, (k * s) / t + 2]), working: `P = kQ/R, so k = ${p} × ${r} ÷ ${q} = ${num(k)}. Then P = ${num(k)} × ${s} ÷ ${t} = ${num((k * s) / t)}.` };
  }),
  ...make("SS2", "UND", "Algebraic Fractions", "average", [[3, 5], [-2, 4], [1, -6], [7, -3], [-4, -5], [2, 8]], (p, q) => ({
    prompt: `For which values of x is the fraction (x + 1)/(x²${plus(-(p + q), "x")}${plus(p * q)}) undefined?`, answer: `${num(p)} and ${num(q)}`, wrong: [`${num(-p)} and ${num(-q)}`, "−1 only", `${num(p)} and ${num(-q)}`, `${num(-p)} and ${num(q)}`], working: `It is undefined when the bottom is zero: (x${plus(-p)})(x${plus(-q)}) = 0.`,
  })),
];

const ss3 = [
  ...make("SS3", "SUR", "Surds", "average", [[2, 5, 3], [3, 4, 2], [5, 3, 2], [3, 5, 2], [2, 7, 4], [6, 3, 1]], (n, a, b) => ({
    prompt: `Simplify √${n * a * a} − √${n * b * b}.`, answer: `${a - b === 1 ? "" : a - b}√${n}`, wrong: [`√${n * a * a - n * b * b}`, `${a + b}√${n}`, `${a * a - b * b}√${n}`, `${a - b + 1}√${n}`], working: `${a}√${n} − ${b === 1 ? "" : b}√${n} = ${a - b === 1 ? "" : a - b}√${n}.`,
  })),
  ...make("SS3", "DET", "Coordinate Geometry and Matrices", "average", [[4, 3, 2, 5], [6, 1, -2, 3], [7, 4, 3, 2], [5, -2, 4, 3], [-3, 2, 6, 1], [8, 5, 3, 4]], (a, b, c, d) => ({
    prompt: `A matrix has rows (${num(a)}, ${num(b)}) and (${num(c)}, ${num(d)}). Find its determinant.`, answer: num(a * d - b * c), wrong: all([a * d + b * c, b * c - a * d, a * b - c * d, a * c - b * d, a + d - b - c]), working: `ad − bc = ${num(a)} × ${num(d)} − ${b < 0 ? `(${num(b)})` : b} × ${c < 0 ? `(${num(c)})` : c} = ${num(a * d - b * c)}.`,
  })),
  ...make("SS3", "LIN", "Coordinate Geometry and Matrices", "average", [[2, 1, 5], [3, 2, -1], [-2, 3, 4], [4, -1, 3], [-3, 2, 5], [5, 1, -2]], (m, x, y) => {
    const line = (gradient: number, cut: number) => `y = ${times(gradient, "x")}${plus(cut)}`;
    const c = y - m * x;
    return { prompt: `Find the equation of the line with gradient ${num(m)} that passes through (${num(x)}, ${num(y)}).`, answer: line(m, c), wrong: [line(m, -c), line(m, y), line(-m, c), line(m, y + m * x), line(m, x)], working: `y = ${times(m, "x")} + c. Put in the point: ${num(y)} = ${num(m * x)} + c, so c = ${num(c)}.` };
  }),
  ...make("SS3", "DIF", "Calculus", "average", [[2, -5, 3], [3, 4, 2], [1, -8, 5], [4, -3, 1], [5, 2, 2], [2, 7, 4]], (a, b, x) => ({
    prompt: `Find the gradient of the curve y = ${times(a, "x²")}${plus(b, "x")} + 1 at the point where x = ${x}.`, answer: num(2 * a * x + b), wrong: all([a * x * x + b * x + 1, 2 * a * x, a * x + b, 2 * a * x - b]), working: `dy/dx = ${2 * a}x${plus(b)}. At x = ${x} this is ${2 * a * x}${plus(b)} = ${num(2 * a * x + b)}.`,
  })),
  ...make("SS3", "ITG", "Calculus", "challenging", [[2, 3, 1, 3], [4, 1, 0, 2], [6, -2, 1, 4], [2, 5, 0, 3], [8, 3, 1, 2], [4, -1, 2, 5]], (a, b, p, q) => {
    const f = (x: number) => (a / 2) * x * x + b * x;
    return { prompt: `Evaluate the integral of (${a}x${plus(b)}) from x = ${p} to x = ${q}.`, answer: num(f(q) - f(p)), wrong: all([f(q) + f(p) === f(q) ? f(q) + 2 : f(q) + f(p), a * q + b - (a * p + b), f(q) - f(p) + b, a * q * q + b * q]), working: `The integral is ${times(a / 2, "x²")}${plus(b, "x")}. At ${q} it is ${num(f(q))} and at ${p} it is ${num(f(p))}: the difference is ${num(f(q) - f(p))}.` };
  }),
  ...make("SS3", "MIN", "Calculus", "challenging", [[6, 11], [4, 9], [8, 3], [10, 30], [2, 7], [12, 40]], (b, c) => ({
    prompt: `Find the minimum value of y = x² − ${b}x + ${c}.`, answer: num(c - (b * b) / 4), wrong: all([b / 2, c, c + (b * b) / 4, c - (b * b) / 2, c - b]), working: `dy/dx = 2x − ${b} = 0 gives x = ${b / 2}. Then y = ${(b * b) / 4} − ${(b * b) / 2} + ${c} = ${num(c - (b * b) / 4)}.`,
  })),
  ...make("SS3", "DEP", "Business Arithmetic", "average", [[400000, 10], [250000, 20], [800000, 15], [500000, 12], [1200000, 25], [600000, 5]], (v, r) => {
    const end = v * (1 - r / 100) ** 2;
    return { prompt: `A generator bought for ${naira(v)} loses ${r}% of its value each year. What is it worth after 2 years?`, answer: naira(end), wrong: allNaira([v * (1 - (2 * r) / 100), v * (1 - r / 100), v - end, v * (1 + r / 100) ** 2]), working: `${num(v)} × ${num(1 - r / 100)}² = ${naira(end)}.` };
  }),
  ...make("SS3", "DVD", "Business Arithmetic", "average", [[500, 100, 12], [800, 50, 15], [1200, 100, 8], [2000, 50, 10], [1500, 200, 6], [2500, 100, 14]], (n, price, d) => ({
    prompt: `A company declares a dividend of ${d}%. How much is paid to someone who holds ${num(n)} shares with a nominal value of ${naira(price)} each?`, answer: naira((n * price * d) / 100), wrong: allNaira([n * d, n * price, (n * price * d) / 1000, (n * price * d) / 100 + n]), working: `Nominal value = ${num(n)} × ${price} = ${naira(n * price)}. ${d}% of this is ${naira((n * price * d) / 100)}.`,
  })),
  ...make("SS3", "TIM", "Latitude and Longitude", "average", [[15, 60, 10], [30, 75, 8], [0, 45, 12], [10, 100, 7], [20, 80, 9], [5, 50, 11]], (a, b, hour) => {
    const gap = (b - a) / 15;
    const clock = (time: number) => `${((time + 11) % 12) + 1}:00 ${time % 24 < 12 ? "a.m." : "p.m."}`;
    return { prompt: `Town A is on longitude ${a}°${a ? "E" : ""} and town B is on longitude ${b}°E. When the local time at A is ${clock(hour)}, what is it at B?`, answer: clock(hour + gap), wrong: [clock(hour - gap + 24), clock(hour + gap + 1), clock(hour + gap - 1), clock(hour)], working: `The difference is ${b - a}°. At 15° an hour this is ${gap} hours, and places to the east are ahead.` };
  }),
  ...make("SS3", "TRE", "Trigonometric Graphs", "challenging", [["sin", "½", 30, 150], ["cos", "½", 60, 300], ["sin", "−½", 210, 330], ["cos", "−½", 120, 240], ["tan", "1", 45, 225], ["tan", "−1", 135, 315]], (f, v, a, b) => {
    const pair = (p: number, q: number) => `${p}° and ${q}°`;
    return { prompt: `Solve ${f} θ = ${v} for values of θ from 0° to 360°.`, answer: pair(a, b), wrong: [[30, 150], [60, 300], [210, 330], [120, 240], [45, 225], [135, 315]].filter(([p]) => p !== a).map(([p, q]) => pair(p, q)).slice(a % 3, (a % 3) + 3), working: `Both angles give ${f} θ = ${v}: ${f} ${a}° = ${v} and ${f} ${b}° = ${v}.` };
  }),
  ...make("SS3", "QRT", "Statistics", "average", [[[3, 7, 8, 12, 15, 18, 21]], [[22, 25, 30, 34, 38, 41, 47]], [[5, 6, 9, 11, 14, 20, 23]], [[40, 44, 51, 53, 60, 62, 70]], [[1, 4, 6, 9, 13, 16, 19]], [[12, 14, 19, 23, 27, 32, 36]]], (list) => ({
    prompt: `Find the interquartile range of ${list.join(", ")}.`, answer: num(list[5] - list[1]), wrong: all([list[6] - list[0], list[3], (list[5] - list[1]) / 2, list[5], list[4] - list[2]]), working: `There are 7 values in order. The lower quartile is the 2nd, ${list[1]}, and the upper quartile is the 6th, ${list[5]}: ${list[5]} − ${list[1]} = ${list[5] - list[1]}.`,
  })),
];

export const workedMathematics = [...jss1, ...jss2, ...jss3, ...ss1, ...ss2, ...ss3];
