import { all, calculations, down, num, sum, up } from "@/lib/bank/worked/tools";
import { SUBJECTS } from "@/lib/subjects";

const make = calculations(SUBJECTS.physics, "PHY");

const physics = [
  ...make("SS1", "ACC", "Uniformly Accelerated Motion and Equations of Motion", "simple", [[5, 25, 4], [0, 30, 6], [10, 40, 5], [8, 20, 3], [15, 50, 7], [4, 34, 10]], (u, v, t) => ({
    prompt: `The velocity of a car changes from ${u} m s⁻¹ to ${v} m s⁻¹ in ${t} s. What is its acceleration?`, answer: `${num((v - u) / t)} m s⁻²`, wrong: all([(v + u) / t, v / t, (v - u) * t, (v - u) / t + 1, (v - u) / t + 2], " m s⁻²"), working: `a = (v − u)/t = (${v} − ${u})/${t} = ${num((v - u) / t)} m s⁻².`,
  })),
  ...make("SS1", "DIS", "Uniformly Accelerated Motion and Equations of Motion", "average", [[4, 2, 5], [10, 3, 4], [6, 4, 3], [0, 5, 6], [12, 2, 8], [5, 6, 2]], (u, a, t) => ({
    prompt: `A body moving at ${u} m s⁻¹ accelerates at ${a} m s⁻² for ${t} s. How far does it travel in this time?`, answer: `${u * t + (a * t * t) / 2} m`, wrong: all([u * t + a * t * t, u + a * t, (a * t * t) / 2 + u, u * t + (a * t) / 2], " m"), working: `s = ut + ½at² = ${u} × ${t} + ½ × ${a} × ${t}² = ${u * t + (a * t * t) / 2} m.`,
  })),
  ...make("SS1", "FAL", "Uniformly Accelerated Motion and Equations of Motion", "average", [[2], [3], [4], [5], [6], [1.2]], (t) => ({
    prompt: `A stone falls from rest and hits the ground after ${t} s. From what height did it fall? [g = 10 m s⁻²]`, answer: `${num(5 * t * t)} m`, wrong: all([10 * t * t, 10 * t, 5 * t, 5 * t * t + 10], " m"), working: `h = ½gt² = ½ × 10 × ${t}² = ${num(5 * t * t)} m.`,
  })),
  ...make("SS1", "KMH", "Motion and Types of Motion", "simple", [[72], [54], [90], [108], [36], [126]], (v) => ({
    prompt: `Convert ${v} km h⁻¹ to m s⁻¹.`, answer: `${v / 3.6} m s⁻¹`, wrong: all([v * 3.6, v / 6, v / 3.6 + 5, v / 3], " m s⁻¹"), working: `${v} × 1000 ÷ 3600 = ${v / 3.6} m s⁻¹.`,
  })),
  ...make("SS1", "DEN", "Density and Relative Density", "simple", [[540, 200], [316, 40], [445, 50], [270, 100], [780, 100], [96, 120]], (m, v) => ({
    prompt: `A block has a mass of ${m} g and a volume of ${v} cm³. What is its density?`, answer: `${num(m / v)} g cm⁻³`, wrong: all([v / m, m - v, m / v + 1, (m / v) * 2, m / v / 2], " g cm⁻³").filter((option) => !option.startsWith("−")), working: `Density = mass ÷ volume = ${m} ÷ ${v} = ${num(m / v)} g cm⁻³.`,
  })),
  ...make("SS1", "WRK", "Work, Energy and Power", "average", [[20, 5, 4], [50, 12, 10], [30, 8, 6], [75, 4, 5], [120, 10, 8], [40, 15, 20]], (m, h, t) => ({
    prompt: `A pump raises ${m} kg of water through a height of ${h} m in ${t} s. What power does it develop? [g = 10 m s⁻²]`, answer: `${num((m * 10 * h) / t)} W`, wrong: all([m * 10 * h, (m * h) / t, m * 10 * h * t, (m * 10 * h) / t + 50, (m * 10) / t], " W"), working: `Work = mgh = ${num(m * 10 * h)} J. Power = ${num(m * 10 * h)} ÷ ${t} = ${num((m * 10 * h) / t)} W.`,
  })),
  ...make("SS1", "KEN", "Work, Energy and Power", "average", [[2, 6], [5, 8], [10, 12], [0.5, 20], [3, 10], [8, 5]], (m, v) => ({
    prompt: `Calculate the kinetic energy of a body of mass ${m} kg moving at ${v} m s⁻¹.`, answer: `${num((m * v * v) / 2)} J`, wrong: all([m * v * v, (m * v) / 2, m * v, (m * m * v) / 2], " J"), working: `½mv² = ½ × ${m} × ${v}² = ${num((m * v * v) / 2)} J.`,
  })),
  ...make("SS1", "HOO", "Elasticity", "average", [[10, 2, 25], [20, 5, 60], [6, 3, 14], [15, 4, 45], [12, 3, 20], [8, 2, 30]], (f, e, g) => ({
    prompt: `A force of ${f} N stretches a spring by ${e} cm. What force stretches it by ${num((e * g) / f)} cm, if the elastic limit is not passed?`, answer: `${g} N`, wrong: all([(f * f) / g, f + (e * g) / f, g + 5, g - 4, g + 10], " N"), working: `F = ke, so k = ${f} ÷ ${e} = ${num(f / e)} N cm⁻¹ and F = ${num(f / e)} × ${num((e * g) / f)} = ${g} N.`,
  })),
  ...make("SS1", "OHM", "Current Electricity", "simple", [[12, 4], [24, 8], [9, 3], [240, 60], [6, 12], [15, 6]], (v, r) => ({
    prompt: `A potential difference of ${v} V is applied across a resistor of ${r} Ω. What current flows?`, answer: `${num(v / r)} A`, wrong: all([v * r, r / v, v / r + 1, v - r, v + r], " A").filter((option) => !option.startsWith("−")), working: `I = V/R = ${v}/${r} = ${num(v / r)} A.`,
  })),
  ...make("SS1", "CHG", "Current Electricity", "average", [[2, 3], [0.5, 10], [4, 5], [1.5, 2], [3, 4], [0.2, 15]], (i, minutes) => ({
    prompt: `A current of ${i} A flows for ${minutes} minutes. How much charge passes?`, answer: `${num(i * minutes * 60)} C`, wrong: all([i * minutes, (minutes * 60) / i, i * minutes * 6, i * minutes * 30], " C"), working: `Q = It = ${i} × ${minutes} × 60 = ${num(i * minutes * 60)} C.`,
  })),

  ...make("SS2", "RES", "Scalars and Vectors", "average", [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25]], (a, b, c) => ({
    prompt: `Forces of ${a} N and ${b} N act on a body at right angles to each other. What is their resultant?`, answer: `${c} N`, wrong: all([a + b, b - a, a * b, c + 2], " N"), working: `R² = ${a}² + ${b}² = ${c * c}, so R = ${c} N.`,
  })),
  ...make("SS2", "NEW", "Newton's Laws and Momentum", "average", [[5, 30, 10], [4, 50, 14], [10, 80, 20], [2, 25, 9], [8, 100, 36], [6, 45, 9]], (m, f, r) => ({
    prompt: `A box of mass ${m} kg is pulled along a floor by a force of ${f} N. Friction is ${r} N. What is its acceleration?`, answer: `${num((f - r) / m)} m s⁻²`, wrong: all([f / m, (f + r) / m, r / m, (f - r) * m], " m s⁻²"), working: `Resultant force = ${f} − ${r} = ${f - r} N. a = F/m = ${f - r}/${m} = ${num((f - r) / m)} m s⁻².`,
  })),
  ...make("SS2", "MOM", "Newton's Laws and Momentum", "challenging", [[4, 10, 6], [2, 15, 3], [5, 12, 10], [3, 8, 1], [6, 9, 12], [1, 20, 4]], (a, u, b) => ({
    prompt: `A trolley of mass ${a} kg moving at ${u} m s⁻¹ hits a trolley of mass ${b} kg at rest, and they move on together. What is their common velocity?`, answer: `${num((a * u) / (a + b))} m s⁻¹`, wrong: all([(a * u) / b, u / 2, u, (b * u) / (a + b), (a * u) / (a + b) + 1], " m s⁻¹"), working: `Momentum before = ${a} × ${u} = ${a * u}. Momentum after = ${a + b}v. v = ${a * u}/${a + b} = ${num((a * u) / (a + b))} m s⁻¹.`,
  })),
  ...make("SS2", "LIQ", "Pressure and Fluids", "average", [[5, 1000], [12, 1000], [2, 800], [8, 1000], [0.5, 13600], [20, 1030]], (h, d) => ({
    prompt: `Find the pressure due to a liquid of density ${num(d)} kg m⁻³ at a depth of ${h} m. [g = 10 m s⁻²]`, answer: `${num(h * d * 10)} Pa`, wrong: all([h * d, (d * 10) / h, h * d * 100, h * d * 5], " Pa"), working: `p = hρg = ${h} × ${num(d)} × 10 = ${num(h * d * 10)} Pa.`,
  })),
  ...make("SS2", "SHC", "Heat Energy", "average", [[2, 20, 50, 400], [0.5, 25, 85, 4200], [3, 30, 40, 900], [1.5, 10, 60, 4200], [4, 15, 40, 130], [0.2, 20, 120, 450]], (m, a, b, c) => ({
    prompt: `How much heat raises the temperature of ${m} kg of a substance from ${a} °C to ${b} °C? [Specific heat capacity = ${num(c)} J kg⁻¹ K⁻¹]`, answer: `${num(m * c * (b - a))} J`, wrong: all([m * c * b, m * c * (a + b), c * (b - a), m * c * (b - a) * 10, (m * c * (b - a)) / 2], " J"), working: `Q = mcθ = ${m} × ${num(c)} × ${b - a} = ${num(m * c * (b - a))} J.`,
  })),
  ...make("SS2", "WAV", "Waves", "simple", [[50, 6], [250, 1.32], [100, 3.4], [20, 0.5], [400, 0.85], [15, 4]], (f, l) => ({
    prompt: `A wave has a frequency of ${f} Hz and a wavelength of ${l} m. What is its speed?`, answer: `${num(f * l)} m s⁻¹`, wrong: all([f / l, f + l, (f * l) / 2, f * l * 10], " m s⁻¹"), working: `v = fλ = ${f} × ${l} = ${num(f * l)} m s⁻¹.`,
  })),
  ...make("SS2", "ECH", "Waves", "average", [[2, 340], [0.5, 340], [3, 330], [1.2, 340], [4, 330], [0.8, 335]], (t, v) => ({
    prompt: `A girl claps and hears the echo from a cliff ${t} s later. How far away is the cliff? [Speed of sound = ${v} m s⁻¹]`, answer: `${num((v * t) / 2)} m`, wrong: all([v * t, v / t, v * t * 2, (v * t) / 4, v / 2], " m"), working: `The sound goes there and back, so 2d = ${v} × ${t} and d = ${num((v * t) / 2)} m.`,
  })),
  ...make("SS2", "MIR", "Light and Optics", "challenging", [[10, 30], [15, 60], [20, 30], [12, 36], [10, 15], [20, 60]], (f, u) => {
    const v = (f * u) / (u - f);
    return { prompt: `An object is ${u} cm in front of a concave mirror of focal length ${f} cm. How far from the mirror is the image?`, answer: `${num(v)} cm`, wrong: all([(f * u) / (u + f), u - f, u + f, v * 2, v / 2], " cm"), working: `1/v = 1/f − 1/u = 1/${f} − 1/${u}, so v = ${num(v)} cm.` };
  }),
  ...make("SS2", "DEP", "Light and Optics", "average", [[12, 9], [8, 6], [15, 10], [20, 15], [6, 4], [16, 12]], (real, seen) => ({
    prompt: `A coin at the bottom of a tank of liquid ${real} cm deep seems to be only ${seen} cm below the surface. What is the refractive index of the liquid?`, answer: num(real / seen), wrong: all([seen / real, (real - seen) / seen, (real + seen) / real, real / seen + 0.25, real / seen + 0.1]), working: `n = real depth ÷ apparent depth = ${real}/${seen} = ${num(real / seen)}.`,
  })),
  ...make("SS2", "MAC", "Machines", "average", [[600, 200, 4], [900, 150, 8], [480, 160, 5], [750, 250, 4], [1200, 300, 5], [360, 90, 5]], (l, e, vr) => ({
    prompt: `A machine with a velocity ratio of ${vr} lifts a load of ${num(l)} N with an effort of ${e} N. What is its efficiency?`, answer: `${num((l / e / vr) * 100)}%`, wrong: all([(vr / (l / e)) * 100, (e / l) * 100, (l / e / vr) * 100 - 10, (l / e / vr) * 100 + 5], "%"), working: `Mechanical advantage = ${num(l)}/${e} = ${num(l / e)}. Efficiency = MA/VR × 100 = ${num(l / e)}/${vr} × 100 = ${num((l / e / vr) * 100)}%.`,
  })),
  ...make("SS2", "PAR", "Current Electricity", "average", [[3, 6], [4, 12], [10, 15], [20, 5], [6, 12], [8, 24]], (a, b) => ({
    prompt: `Resistors of ${a} Ω and ${b} Ω are joined in parallel. What is their combined resistance?`, answer: `${num((a * b) / (a + b))} Ω`, wrong: all([a + b, (a + b) / 2, (a + b) / (a * b), a * b, Math.abs(b - a)], " Ω"), working: `R = (${a} × ${b})/(${a} + ${b}) = ${a * b}/${a + b} = ${num((a * b) / (a + b))} Ω.`,
  })),

  ...make("SS3", "KWH", "Current Electricity", "average", [[1500, 4, 30, 60], [100, 10, 30, 50], [2000, 3, 20, 70], [750, 8, 10, 65], [60, 12, 25, 80], [1200, 5, 15, 90]], (w, h, d, c) => ({
    prompt: `A ${num(w)} W appliance is used for ${h} hours a day for ${d} days. Electricity costs ₦${c} per kWh. What does it cost to run?`, answer: `₦${num((w / 1000) * h * d * c)}`, wrong: [(w / 1000) * h * d, (w / 1000) * h * c, (w / 100) * h * d * c, (w / 1000) * d * c].map((value) => `₦${num(value)}`), working: `Energy = ${w / 1000} kW × ${h * d} h = ${num((w / 1000) * h * d)} kWh. Cost = ${num((w / 1000) * h * d)} × ${c} = ₦${num((w / 1000) * h * d * c)}.`,
  })),
  ...make("SS3", "EMF", "Current Electricity", "average", [[12, 5, 1], [6, 2.5, 0.5], [9, 4, 0.5], [24, 10, 2], [3, 1.4, 0.1], [10, 3, 2]], (e, big, r) => ({
    prompt: `A cell of e.m.f. ${e} V and internal resistance ${r} Ω is connected to a ${big} Ω resistor. What current flows?`, answer: `${num(e / (big + r))} A`, wrong: all([e / big, e / r, e * (big + r), e / (big + r) + 0.5, e / (big - r)], " A"), working: `I = E/(R + r) = ${e}/(${big} + ${r}) = ${num(e / (big + r))} A.`,
  })),
  ...make("SS3", "TRF", "Electromagnetism", "average", [[240, 2000, 100], [240, 1200, 60], [220, 1100, 50], [240, 800, 40], [120, 600, 90], [33000, 5500, 40]], (v, p, s) => ({
    prompt: `A transformer has ${num(p)} turns on the primary coil and ${s} on the secondary. The primary voltage is ${num(v)} V. What is the secondary voltage?`, answer: `${num((v * s) / p)} V`, wrong: all([(v * p) / s, v / s, (v * s) / p / 2, ((v * s) / p) * 2, p / s], " V"), working: `Vₛ/Vₚ = Nₛ/Nₚ, so Vₛ = ${num(v)} × ${s}/${num(p)} = ${num((v * s) / p)} V.`,
  })),
  ...make("SS3", "HLF", "Atomic and Nuclear Physics", "average", [[80, 5, 15], [64, 3, 12], [200, 10, 20], [96, 2, 10], [160, 8, 32], [120, 6, 18]], (n, h, t) => ({
    prompt: `A radioactive source of mass ${n} g has a half-life of ${h} days. What mass is left after ${t} days?`, answer: `${num(n / 2 ** (t / h))} g`, wrong: all([n / (t / h), n - n / 2 ** (t / h), n / 2 ** (t / h - 1), n / 2 ** (t / h + 1), n / 2], " g"), working: `${t} days is ${t / h} half-lives. ${n} ÷ 2${up(t / h)} = ${num(n / 2 ** (t / h))} g.`,
  })),
  ...make("SS3", "PHO", "Atomic and Nuclear Physics", "challenging", [[5, 2], [4.2, 2.3], [6.1, 4.5], [3.5, 1.9], [7, 4.8], [2.9, 2.1]], (e, w) => ({
    prompt: `Light whose photons have an energy of ${e} eV falls on a metal with a work function of ${w} eV. What is the maximum kinetic energy of the electrons given off?`, answer: `${num(e - w)} eV`, wrong: all([e + w, e, e / w, w, e * w], " eV"), working: `Maximum kinetic energy = photon energy − work function = ${e} − ${w} = ${num(e - w)} eV.`,
  })),
  ...make("SS3", "CAP", "Fields", "average", [[2, 3, 5], [4, 6, 10], [1, 5, 2], [8, 12, 4], [3, 7, 10], [20, 30, 50]], (a, b, c) => ({
    prompt: `Capacitors of ${a} μF, ${b} μF and ${c} μF are connected in parallel. What is their combined capacitance?`, answer: `${a + b + c} μF`, wrong: [`${num(1 / (1 / a + 1 / b + 1 / c))} μF`, `${num((a + b + c) / 3)} μF`, `${a * b * c} μF`, `${a + b} μF`], working: `In parallel the capacitances add: ${a} + ${b} + ${c} = ${a + b + c} μF.`,
  })),
  ...make("SS3", "RMS", "Alternating Current", "average", [[10], [14], [20], [28], [5], [340]], (peak) => ({
    prompt: `The peak value of an alternating voltage is ${peak} V. What is its r.m.s. value? [√2 = 1.414]`, answer: `${num(peak / 1.414, 1)} V`, wrong: [peak * 1.414, peak / 2, peak * 2, peak / 1.732].map((value) => `${num(value, 1)} V`), working: `r.m.s. value = peak value ÷ √2 = ${peak} ÷ 1.414 = ${num(peak / 1.414, 1)} V.`,
  })),
  ...make("SS3", "GRV", "Fields", "challenging", [[2, 90], [3, 180], [4, 160], [5, 100], [2, 360], [3, 450]], (k, f) => ({
    prompt: `The gravitational force between two bodies is ${f} N. What does it become if the distance between them is made ${k} times as great?`, answer: `${num(f / (k * k))} N`, wrong: all([f / k, f * k, f * k * k, f / (k * k * k)], " N"), working: `The force is inversely proportional to the square of the distance: ${f} ÷ ${k}² = ${num(f / (k * k))} N.`,
  })),
];

const mix = calculations(SUBJECTS.chemistry, "CHM");
const chemistry = [
  ...mix("SS1", "MOL", "Stoichiometry and the Mole", "simple", [["NaOH", 40, "Na = 23, O = 16, H = 1", 10], ["CaCO₃", 100, "Ca = 40, C = 12, O = 16", 25], ["H₂O", 18, "H = 1, O = 16", 36], ["CO₂", 44, "C = 12, O = 16", 11], ["MgO", 40, "Mg = 24, O = 16", 8], ["NH₃", 17, "N = 14, H = 1", 51]], (formula, m, given, g) => ({
    prompt: `How many moles are there in ${g} g of ${formula}? [${given}]`, answer: `${num(g / m)} mol`, wrong: all([m / g, g * m, (g / m) * 2, g / m + 0.1, g / m / 2], " mol"), working: `The molar mass is ${m} g mol⁻¹. ${g} ÷ ${m} = ${num(g / m)} mol.`,
  })),
  ...mix("SS1", "MAS", "Stoichiometry and the Mole", "average", [["H₂SO₄", 98, "H = 1, S = 32, O = 16", 0.5], ["NaCl", 58.5, "Na = 23, Cl = 35.5", 2], ["CuSO₄", 160, "Cu = 64, S = 32, O = 16", 0.25], ["KOH", 56, "K = 39, O = 16, H = 1", 1.5], ["HNO₃", 63, "H = 1, N = 14, O = 16", 0.2], ["CaO", 56, "Ca = 40, O = 16", 3]], (formula, m, given, n) => ({
    prompt: `What is the mass of ${n} mol of ${formula}? [${given}]`, answer: `${num(n * m)} g`, wrong: all([m, m / n, n * m * 2, n * m + 10, (n * m) / 2], " g"), working: `The molar mass is ${m} g mol⁻¹. ${n} × ${m} = ${num(n * m)} g.`,
  })),
  ...mix("SS1", "PCT", "Stoichiometry and the Mole", "average", [["oxygen", "CaCO₃", 48, 100, "Ca = 40, C = 12, O = 16"], ["nitrogen", "NH₄NO₃", 28, 80, "N = 14, H = 1, O = 16"], ["magnesium", "MgO", 24, 40, "Mg = 24, O = 16"], ["sulphur", "SO₂", 32, 64, "S = 32, O = 16"], ["sodium", "NaOH", 23, 40, "Na = 23, O = 16, H = 1"], ["copper", "CuO", 64, 80, "Cu = 64, O = 16"]], (element, formula, part, m, given) => ({
    prompt: `What is the percentage by mass of ${element} in ${formula}? [${given}]`, answer: `${num((part / m) * 100, 1)}%`, wrong: [100 - (part / m) * 100, part, (part / m) * 50, (part / m) * 100 + 10, (part / m) * 100 - 5].map((value) => `${num(value, 1)}%`), working: `The formula mass is ${m}, and ${element} makes up ${part} of it. ${part}/${m} × 100 = ${num((part / m) * 100, 1)}%.`,
  })),
  ...mix("SS1", "BOY", "States of Matter and Gas Laws", "average", [[200, 100, 400], [150, 2, 3], [600, 760, 380], [80, 5, 2], [450, 1, 3], [240, 100, 80]], (v, p, q) => ({
    prompt: `A gas occupies ${v} cm³ at a pressure of ${p} ${p > 50 ? "mmHg" : "atm"}. What volume does it occupy at ${q} ${p > 50 ? "mmHg" : "atm"}, if the temperature does not change?`, answer: `${num((v * p) / q)} cm³`, wrong: all([(v * q) / p, v, v + (q - p), (v * p) / q + 50, (v * p) / q / 2], " cm³"), working: `P₁V₁ = P₂V₂, so V₂ = ${p} × ${v} ÷ ${q} = ${num((v * p) / q)} cm³.`,
  })),
  ...mix("SS1", "CHA", "States of Matter and Gas Laws", "average", [[300, 27, 127], [500, 27, 87], [120, 27, 77], [450, 27, 327], [250, -23, 27], [600, 27, -73]], (v, a, b) => ({
    prompt: `A gas occupies ${v} cm³ at ${num(a)} °C. What volume does it occupy at ${num(b)} °C, if the pressure does not change?`, answer: `${num((v * (b + 273)) / (a + 273))} cm³`, wrong: [(v * b) / a, (v * (a + 273)) / (b + 273), v + (b - a) * 10, v].map((value) => `${num(Math.abs(value))} cm³`), working: `Change to kelvin: ${a + 273} K and ${b + 273} K. V₂ = ${v} × ${b + 273}/${a + 273} = ${num((v * (b + 273)) / (a + 273))} cm³.`,
  })),
  ...mix("SS1", "NEU", "Atomic Structure", "simple", [["sodium", 11, 23], ["chlorine", 17, 35], ["calcium", 20, 40], ["iron", 26, 56], ["phosphorus", 15, 31], ["potassium", 19, 39]], (name, z, a) => ({
    prompt: `An atom of ${name} has an atomic number of ${z} and a mass number of ${a}. How many neutrons does it have?`, answer: num(a - z), wrong: all([z, a, a + z, a - z + 1, a - z - 1]), working: `Neutrons = mass number − atomic number = ${a} − ${z} = ${a - z}.`,
  })),

  ...mix("SS2", "TIT", "Acids, Bases and Salts", "challenging", [[20, 0.1, 25], [30, 0.2, 25], [24, 0.5, 20], [15, 0.1, 25], [18, 0.25, 20], [40, 0.1, 25]], (va, ca, vb) => ({
    prompt: `${va} cm³ of ${ca} mol dm⁻³ hydrochloric acid exactly neutralises ${vb} cm³ of sodium hydroxide solution. What is the concentration of the alkali?`, answer: `${num((va * ca) / vb, 4)} mol dm⁻³`, wrong: [(vb * ca) / va, (va * ca) / vb / 2, ((va * ca) / vb) * 2, ca].map((value) => `${num(value, 4)} mol dm⁻³`), working: `HCl and NaOH react in the ratio 1 : 1. C = ${ca} × ${va} ÷ ${vb} = ${num((va * ca) / vb, 4)} mol dm⁻³.`,
  })),
  ...mix("SS2", "CON", "Water and Solutions", "average", [["NaOH", 40, 8, 500], ["NaCl", 58.5, 11.7, 250], ["KOH", 56, 14, 500], ["Na₂CO₃", 106, 21.2, 1000], ["NaOH", 40, 2, 250], ["HNO₃", 63, 12.6, 400]], (formula, m, g, v) => ({
    prompt: `${g} g of ${formula} is dissolved in water to make ${num(v)} cm³ of solution. What is the concentration in mol dm⁻³? [Molar mass of ${formula} = ${m} g mol⁻¹]`, answer: `${num(g / m / (v / 1000))} mol dm⁻³`, wrong: all([(g / m) * (v / 1000), g / (v / 1000), (g / m / (v / 1000)) * 2, g / m / (v / 1000) + 0.3, g / m / (v / 1000) / 2], " mol dm⁻³"), working: `${g} ÷ ${m} = ${num(g / m)} mol in ${v / 1000} dm³. ${num(g / m)} ÷ ${v / 1000} = ${num(g / m / (v / 1000))} mol dm⁻³.`,
  })),
  ...mix("SS2", "GAS", "Stoichiometry and the Mole", "average", [["oxygen", 0.5], ["hydrogen", 2], ["carbon(IV) oxide", 0.25], ["nitrogen", 1.5], ["ammonia", 0.1], ["chlorine", 3]], (gas, n) => ({
    prompt: `What volume does ${n} mol of ${gas} occupy at s.t.p.? [Molar volume of a gas at s.t.p. = 22.4 dm³]`, answer: `${num(n * 22.4)} dm³`, wrong: all([22.4 / n, 22.4 + n, n * 11.2, 22.4, n * 44.8], " dm³"), working: `${n} × 22.4 = ${num(n * 22.4)} dm³.`,
  })),
  ...mix("SS2", "FAR", "Electrolysis", "challenging", [["copper", 64, 2, 2, 965], ["silver", 108, 1, 1, 965], ["copper", 64, 2, 5, 1930], ["silver", 108, 1, 0.5, 1930], ["lead", 207, 2, 2, 1930], ["aluminium", 27, 3, 10, 2895]], (metal, m, charge, i, t) => ({
    prompt: `A current of ${i} A is passed for ${num(t)} s through a solution or melt that contains ${metal} ions of charge ${charge}+. What mass of ${metal} is deposited? [Relative atomic mass = ${m}, 1 faraday = 96,500 C]`, answer: `${num((m * i * t) / (charge * 96500), 3)} g`, wrong: [(m * i * t) / 96500, (m * i * t) / (charge * 2 * 96500), (m * i * t * charge) / 96500, (m * i * t) / 965000, (m * i * t * 3) / (charge * 96500)].map((value) => `${num(value, 3)} g`), working: `Q = It = ${num(i * t)} C, which is ${num((i * t) / 96500, 3)} F. ${charge} F deposit${charge === 1 ? "s" : ""} 1 mol (${m} g), so the mass is ${num((i * t) / 96500, 3)} × ${m}${charge === 1 ? "" : ` ÷ ${charge}`} = ${num((m * i * t) / (charge * 96500), 3)} g.`,
  })),
  ...mix("SS2", "OXN", "Oxidation and Reduction", "average", [["Mn", "KMnO₄", 7], ["Cr", "K₂Cr₂O₇", 6], ["S", "H₂SO₄", 6], ["N", "HNO₃", 5], ["Fe", "Fe₂O₃", 3], ["Cl", "KClO₃", 5]], (element, formula, n) => ({
    prompt: `What is the oxidation number of ${element} in ${formula}?`, answer: `+${n}`, wrong: [`+${n - 1}`, `+${n + 1}`, `−${n}`, `+${n - 2}`], working: `The oxidation numbers add up to zero, with oxygen −2${/K/.test(formula) ? " and potassium +1" : /H/.test(formula) ? " and hydrogen +1" : ""}. This leaves +${n} for each ${element} atom.`,
  })),
  ...mix("SS2", "PHV", "Acids, Bases and Salts", "average", [[1], [2], [3], [4], [5], [6]], (p) => ({
    prompt: `What is the pH of a solution in which the concentration of hydrogen ions is 1 × 10${up(-p)} mol dm⁻³?`, answer: num(p), wrong: all([-p, 14 - p, p + 1, 10 - p, p + 2]), working: `pH = −log₁₀[H⁺] = −log₁₀(10${up(-p)}) = ${p}.`,
  })),
  ...mix("SS2", "SOL", "Water and Solutions", "average", [[15, 50], [36, 150], [24, 80], [9, 25], [44, 200], [21, 60]], (g, w) => ({
    prompt: `At a certain temperature, ${g} g of a salt just saturates ${w} g of water. What is its solubility in g per 100 g of water?`, answer: num((g / w) * 100), wrong: all([(g / (g + w)) * 100, (w / g) * 100, g * 2 === (g / w) * 100 ? g * 3 : g * 2, g]), working: `${g} ÷ ${w} × 100 = ${num((g / w) * 100)} g per 100 g of water.`,
  })),

  ...mix("SS3", "ALK", "Organic Chemistry", "simple", [["alkane", 6, 2], ["alkene", 5, 0], ["alkyne", 4, -2], ["alkane", 8, 2], ["alkene", 7, 0], ["alkyne", 6, -2]], (family, n, extra) => {
    const formula = (hydrogens: number) => `C${down(n)}H${down(hydrogens)}`;
    return { prompt: `What is the molecular formula of an ${family} with ${n} carbon atoms?`, answer: formula(2 * n + extra), wrong: [2 * n + 2, 2 * n, 2 * n - 2, n].map(formula), working: `The general formula of the ${family}s is CₙH₂ₙ${extra ? (extra > 0 ? "₊₂" : "₋₂") : ""}.` };
  }),
  ...mix("SS3", "MFO", "Organic Chemistry", "average", [["CH₂O", 30, 6, "C₆H₁₂O₆"], ["CH₂O", 30, 2, "C₂H₄O₂"], ["CH", 13, 6, "C₆H₆"], ["CH₂", 14, 4, "C₄H₈"], ["CH₃", 15, 2, "C₂H₆"], ["CH", 13, 2, "C₂H₂"]], (empirical, m, n, formula) => ({
    prompt: `A compound has the empirical formula ${empirical} and a relative molecular mass of ${m * n}. What is its molecular formula? [C = 12, H = 1, O = 16]`, answer: formula, wrong: (/O/.test(formula) ? ["C₃H₆O₃", "C₄H₈O₄", "C₂H₆O"] : /₆$/.test(formula) && n === 6 ? ["C₂H₂", "C₆H₁₂", "C₄H₄"] : n === 4 ? ["C₂H₄", "C₃H₆", "C₄H₁₀"] : ["C₄H₄", "C₃H₈", "CH₄", "C₆H₆"]), working: `The mass of ${empirical} is ${m}. ${m * n} ÷ ${m} = ${n}, so multiply each number of atoms by ${n}.`,
  })),
  ...mix("SS3", "CMB", "Organic Chemistry", "challenging", [["methane", "CH₄", 1, 2], ["propane", "C₃H₈", 3, 0.5], ["ethene", "C₂H₄", 2, 3], ["butane", "C₄H₁₀", 4, 0.5], ["ethane", "C₂H₆", 2, 1.5], ["pentane", "C₅H₁₂", 5, 0.2]], (name, formula, c, n) => ({
    prompt: `How many moles of carbon(IV) oxide form when ${n} mol of ${name}, ${formula}, burns completely in oxygen?`, answer: `${num(n * c)} mol`, wrong: all([n, n * c * 2, c / n, n * (c + 1), n * c + 0.5], " mol").filter((option) => option !== `${num(n * c)} mol`), working: `Each molecule has ${c} carbon atom${c > 1 ? "s" : ""}, so 1 mol gives ${c} mol of CO₂. ${n} × ${c} = ${num(n * c)} mol.`,
  })),
  ...mix("SS3", "ALP", "Nuclear and Industrial Chemistry", "average", [["radium", 226, 88], ["uranium", 238, 92], ["polonium", 210, 84], ["thorium", 232, 90], ["radon", 222, 86], ["americium", 241, 95]], (name, a, z) => {
    const pair = (mass: number, number: number) => `mass number ${mass}, atomic number ${number}`;
    return { prompt: `An atom of ${name} with mass number ${a} and atomic number ${z} gives off an alpha particle. What are the mass number and atomic number of the atom formed?`, answer: pair(a - 4, z - 2), wrong: [pair(a - 2, z - 4), pair(a, z + 1), pair(a - 4, z), pair(a - 4, z + 2)], working: `An alpha particle is a helium nucleus with mass number 4 and atomic number 2. ${a} − 4 = ${a - 4} and ${z} − 2 = ${z - 2}.` };
  }),
  ...mix("SS3", "RAT", "Nuclear and Industrial Chemistry", "average", [[100, 25, 10], [60, 7.5, 12], [48, 3, 20], [90, 22.5, 8], [32, 4, 15], [200, 12.5, 24]], (n, left, t) => {
    const lives = Math.round(Math.log2(n / left));
    return { prompt: `${n} g of a radioactive isotope decays to ${left} g in ${t} hours. What is its half-life?`, answer: `${num(t / lives)} hours`, wrong: all([t / 2, t / (n / left), t, t * lives, t / lives + 2, t / (lives + 1)], " hours"), working: `${n} halves ${lives} times to give ${left}. ${t} ÷ ${lives} = ${num(t / lives)} hours.` };
  }),
];

const basic = calculations(SUBJECTS.intermediateScience, "ISC");
const intermediate = [
  ...basic("JSS1", "WGT", "Energy", "average", [[5], [12], [30], [45], [8], [60]], (m) => ({
    prompt: `What is the weight of an object of mass ${m} kg on the earth? [g = 10 m/s²]`, answer: `${m * 10} N`, wrong: [`${m} N`, `${m / 10} N`, `${m + 10} N`, `${m * 100} N`], working: `Weight = mass × g = ${m} × 10 = ${m * 10} N.`,
  })),
  ...basic("JSS2", "DEN", "Elements, Compounds, Acids and Bases", "average", [[60, 20], [120, 40], [81, 30], [200, 250], [90, 12], [154, 20]], (m, v) => ({
    prompt: `A piece of solid has a mass of ${m} g and a volume of ${v} cm³. What is its density?`, answer: `${num(m / v)} g/cm³`, wrong: all([v / m, m * v, m / v + 1, m / v + 2.5, (m / v) * 2], " g/cm³"), working: `Density = mass ÷ volume = ${m} ÷ ${v} = ${num(m / v)} g/cm³.`,
  })),
  ...basic("JSS2", "KEL", "Heat, Light and Sound", "simple", [[27], [100], [37], [0], [50], [77]], (c) => ({
    prompt: `Change ${c} °C to kelvin. [0 °C = 273 K]`, answer: `${c + 273} K`, wrong: [`${273 - c} K`, `${c + 100} K`, `${c + 373} K`, `${c + 173} K`].filter((option) => option !== `${c + 273} K`), working: `Add 273: ${c} + 273 = ${c + 273} K.`,
  })),
  ...basic("JSS3", "OHM", "Heat and Electricity", "average", [[12, 3], [6, 2], [9, 0.5], [24, 4], [10, 2.5], [240, 5]], (v, i) => ({
    prompt: `A lamp connected to ${v} V carries a current of ${i} A. What is its resistance?`, answer: `${num(v / i)} Ω`, wrong: all([v * i, i / v, v - i, v + i, v / i + 2], " Ω"), working: `R = V ÷ I = ${v} ÷ ${i} = ${num(v / i)} Ω.`,
  })),
  ...basic("JSS3", "MAC", "Machines and Technology", "average", [[400, 100], [600, 150], [250, 50], [900, 300], [720, 120], [350, 70]], (l, e) => ({
    prompt: `A lever lifts a load of ${l} N with an effort of ${e} N. What is its mechanical advantage?`, answer: num(l / e), wrong: all([e / l, l - e, l / e + 1, l / e + 2, l + e]), working: `Mechanical advantage = load ÷ effort = ${l} ÷ ${e} = ${num(l / e)}.`,
  })),
  ...basic("JSS3", "WRK", "Machines and Technology", "average", [[20, 5], [50, 8], [15, 12], [100, 3], [45, 6], [80, 10]], (f, d) => ({
    prompt: `A boy pushes a box with a force of ${f} N and moves it ${d} m in the direction of the push. How much work does he do?`, answer: `${f * d} J`, wrong: all([f / d, f + d, (f * d) / 2, f * d * 10], " J"), working: `Work = force × distance = ${f} × ${d} = ${f * d} J.`,
  })),
];

const map = calculations(SUBJECTS.geography, "GEO");
const geography = [
  ...map("SS1", "SCL", "Map Reading", "average", [[8, 50000], [5, 100000], [14, 25000], [6.4, 50000], [9, 250000], [3.5, 100000]], (d, s) => ({
    prompt: `Two towns are ${d} cm apart on a map with a scale of 1 : ${num(s)}. How far apart are they on the ground?`, answer: `${num((d * s) / 100000)} km`, wrong: all([(d * s) / 10000, (d * s) / 1000000, (d * s) / 50000, (d * s) / 100000 + 1], " km"), working: `${d} × ${num(s)} = ${num(d * s)} cm, and 100,000 cm make a kilometre: ${num((d * s) / 100000)} km.`,
  })),
  ...map("SS1", "TIM", "The Earth", "challenging", [[15, 6], [30, 9], [45, 7], [60, 5], [75, 8], [90, 4]], (e, hour) => {
    const clock = (time: number) => `${((time + 11) % 12) + 1}:00 ${time < 12 ? "a.m." : "p.m."}`;
    return { prompt: `It is ${clock(hour)} at Greenwich. What is the local time at a place on longitude ${e}°E?`, answer: clock(hour + e / 15), wrong: [hour + e / 15 + 1, hour + e / 15 - 1, hour + e / 15 + 2, hour].map(clock), working: `The earth turns through 15° in an hour: ${e} ÷ 15 = ${e / 15} hour${e > 15 ? "s" : ""}. Places to the east are ahead of Greenwich.` };
  }),
  ...map("SS1", "RNG", "Weather and Climate", "simple", [[34, 22], [31, 24], [40, 18], [28, 15], [37, 26], [33, 19]], (hi, lo) => ({
    prompt: `The highest temperature recorded at a station in a day was ${hi} °C and the lowest was ${lo} °C. What was the daily range of temperature?`, answer: `${hi - lo} °C`, wrong: all([(hi + lo) / 2, hi + lo, hi, lo, hi - lo + 2], " °C"), working: `Range = highest − lowest = ${hi} − ${lo} = ${hi - lo} °C.`,
  })),
  ...map("SS2", "POP", "Transport, Population and Settlement", "average", [[240000, 800], [1500000, 3000], [90000, 450], [3600000, 12000], [75000, 250], [640000, 1600]], (p, a) => ({
    prompt: `A district has ${num(p)} people and an area of ${num(a)} km². What is its population density?`, answer: `${num(p / a)} people per km²`, wrong: all([p / a / 10, (p / a) * 10, p / a + 50, (p / a) * 2], " people per km²"), working: `Density = population ÷ area = ${num(p)} ÷ ${num(a)} = ${num(p / a)} people per km².`,
  })),
  ...map("SS3", "GRT", "Maps and Statistics", "challenging", [[600, 200, 8000], [450, 150, 6000], [900, 400, 10000], [320, 80, 4800], [750, 250, 15000], [500, 140, 7200]], (top, low, d) => ({
    prompt: `A hill rises from ${low} m to ${top} m over a horizontal distance of ${num(d)} m. What is the average gradient?`, answer: `1 in ${num(d / (top - low))}`, wrong: [d / top, d / low, d / (top - low) + 5, d / (top + low), d / (top - low) + 10].map((value) => `1 in ${num(value, 1)}`), working: `The vertical rise is ${top} − ${low} = ${top - low} m. ${top - low} : ${num(d)} = 1 : ${num(d / (top - low))}.`,
  })),
];

const farm = calculations(SUBJECTS.agriculture, "AGR");
const agriculture = [
  ...farm("SS2", "PLA", "Crop Production", "average", [[1, 0.5], [1, 0.25], [0.8, 0.5], [1, 1], [2, 2], [0.5, 0.5]], (a, b) => ({
    prompt: `Maize is planted at a spacing of ${a} m by ${b} m, one plant to a stand. How many plants are there on one hectare? [1 hectare = 10,000 m²]`, answer: num(10000 / (a * b)), wrong: all([10000 / (a + b), 10000 * a * b === 10000 / (a * b) ? 5000 : 10000 * a * b, 20000 / (a * b), 1000 / (a * b)]), working: `Each plant uses ${a} × ${b} = ${num(a * b, 3)} m². 10,000 ÷ ${num(a * b, 3)} = ${num(10000 / (a * b))} plants.`,
  })),
  ...farm("SS2", "FER", "Soil Fertility and Conservation", "challenging", [[60, 15], [90, 20], [120, 46], [45, 15], [80, 20], [100, 25]], (need, percent) => ({
    prompt: `A crop needs ${need} kg of nitrogen per hectare. How much of a fertiliser that contains ${percent}% nitrogen is needed for one hectare?`, answer: `${num((need / percent) * 100, 0)} kg`, wrong: [(need * percent) / 100, need + percent, ((need / percent) * 100) / 2, need * percent].map((value) => `${num(value, 0)} kg`), working: `${percent} kg of nitrogen comes in 100 kg of fertiliser. ${need} ÷ ${percent} × 100 = ${num((need / percent) * 100, 0)} kg.`,
  })),
  ...farm("SS3", "PRO", "Agricultural Finance and Records", "average", [[450000, 280000], [620000, 415000], [180000, 210000], [950000, 700000], [300000, 345000], [720000, 505000]], (income, cost) => ({
    prompt: `A farmer sells produce for ₦${num(income)} and spends ₦${num(cost)} on the season’s work. What is the result?`, answer: `A ${income > cost ? "profit" : "loss"} of ₦${num(Math.abs(income - cost))}`, wrong: [`A ${income > cost ? "loss" : "profit"} of ₦${num(Math.abs(income - cost))}`, `A profit of ₦${num(income + cost)}`, `A ${income > cost ? "profit" : "loss"} of ₦${num(Math.abs(income - cost) + 10000)}`], working: `₦${num(Math.max(income, cost))} − ₦${num(Math.min(income, cost))} = ₦${num(Math.abs(income - cost))}. ${income > cost ? "Income is greater than cost, so it is a profit" : "Cost is greater than income, so it is a loss"}.`,
  })),
];

const code = calculations(SUBJECTS.digital, "DIG");
const digital = [
  ...code("SS1", "BIN", "Number Systems and Data", "average", [[45], [57], [86], [100], [73], [118]], (n) => ({
    prompt: `Convert the decimal number ${n} to binary.`, answer: n.toString(2), wrong: [n + 2, n - 1, n + 4, n + 8].map((value) => value.toString(2)), working: `Divide by 2 again and again and read the remainders upwards. Check: ${[...n.toString(2)].map((bit, index, bits) => (bit === "1" ? 2 ** (bits.length - 1 - index) : 0)).filter(Boolean).join(" + ")} = ${n}.`,
  })),
  ...code("SS1", "HEX", "Number Systems and Data", "average", [["2F"], ["A5"], ["3C"], ["B7"], ["1E"], ["D4"]], (hex) => {
    const n = parseInt(hex, 16);
    return { prompt: `Convert the hexadecimal number ${hex} to decimal.`, answer: num(n), wrong: all([n + 16, n - 16, parseInt([...hex].reverse().join(""), 16), sum([...hex].map((digit) => parseInt(digit, 16)))]), working: `${parseInt(hex[0], 16)} × 16 + ${parseInt(hex[1], 16)} = ${n}.` };
  }),
  ...code("SS1", "SIZ", "Number Systems and Data", "simple", [[4, "KB", "bytes"], [2, "MB", "KB"], [5, "GB", "MB"], [8, "KB", "bytes"], [3, "TB", "GB"], [16, "MB", "KB"]], (n, from, to) => ({
    prompt: `How many ${to} are there in ${n} ${from}? [Use 1,024]`, answer: num(n * 1024), wrong: all([n * 1000, n * 100, 1024 / n, n * 1024 * 8, 1024 + n]), working: `1 ${from} = 1,024 ${to}, so ${n} × 1,024 = ${num(n * 1024)}.`,
  })),
];

export const workedPhysics = physics;
export const workedChemistry = chemistry;
export const workedIntermediateScience = intermediate;
export const workedGeography = geography;
export const workedAgriculture = agriculture;
export const workedDigital = digital;
