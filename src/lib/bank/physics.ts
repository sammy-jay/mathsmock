import { diagram, write } from "@/lib/bank/write";
import { SUBJECTS } from "@/lib/subjects";

const { mcq, theory } = write(SUBJECTS.physics, "PHY");
const CIRCUIT = diagram("circuit", 600, 380, "A 12 V battery connected in series with a 2 Ω resistor and a 4 Ω resistor. An ammeter A is in the circuit.");
const VT = diagram("velocity-time", 640, 400, "Velocity–time graph. Velocity rises steadily from 0 to 20 m/s in the first 5 s, stays at 20 m/s until 15 s, then falls steadily to 0 at 20 s.");
const WAVE = diagram("wave", 640, 360, "A wave drawn as displacement against distance. The highest point is 3 cm above the middle line. Two neighbouring crests are at 2 m and 10 m.");

export const morePhysicsQuestions = [
  mcq(101, "Motion Graphs", "simple", "The graph shows the motion of a car. What is its acceleration during the first 5 seconds?", ["2 m s⁻²", "4 m s⁻²", "10 m s⁻²", "20 m s⁻²"], 1, "Acceleration is the gradient of the graph: 20 ÷ 5 = 4 m s⁻².", VT),
  mcq(102, "Motion Graphs", "challenging", "What total distance does the car in the graph cover in 20 seconds?", ["200 m", "250 m", "300 m", "400 m"], 2, "Distance is the area under the graph. As a trapezium: ½ × (20 + 10) × 20 = 300 m.", VT),
  mcq(103, "Current Electricity", "simple", "What is the reading of the ammeter in the circuit? Ignore the resistance of the battery and the ammeter.", ["2 A", "3 A", "6 A", "72 A"], 0, "Total resistance = 2 + 4 = 6 Ω. I = V ÷ R = 12 ÷ 6 = 2 A.", CIRCUIT),
  mcq(104, "Current Electricity", "average", "What is the potential difference across the 4 Ω resistor in the circuit?", ["4 V", "6 V", "8 V", "12 V"], 2, "The current is 12 ÷ 6 = 2 A, so V = IR = 2 × 4 = 8 V.", CIRCUIT),
  mcq(105, "Current Electricity", "average", "Two 6 Ω resistors are connected in parallel. What is their combined resistance?", ["3 Ω", "6 Ω", "12 Ω", "36 Ω"], 0, "For two resistors in parallel, R = (6 × 6) ÷ (6 + 6) = 3 Ω."),
  mcq(106, "Current Electricity", "challenging", "A 100 W lamp is used for 10 hours a day for 30 days. What does the electricity cost at ₦50 per kWh?", ["₦150", "₦1 500", "₦15 000", "₦150 000"], 1, "0.1 kW × 10 h × 30 = 30 kWh. 30 × ₦50 = ₦1 500."),
  mcq(107, "Waves", "simple", "What is the amplitude of the wave in the diagram?", ["3 cm", "6 cm", "8 m", "10 m"], 0, "The amplitude is the greatest displacement from the middle line, which is 3 cm.", WAVE),
  mcq(108, "Waves", "average", "The wave in the diagram has a frequency of 5 Hz. What is its speed?", ["1.6 m s⁻¹", "10 m s⁻¹", "40 m s⁻¹", "50 m s⁻¹"], 2, "The wavelength is the distance between neighbouring crests: 10 − 2 = 8 m. v = fλ = 5 × 8 = 40 m s⁻¹.", WAVE),
  mcq(109, "Waves", "average", "Which of these waves cannot travel through a vacuum?", ["Light", "Radio waves", "X-rays", "Sound"], 3, "Sound is a mechanical wave and needs a medium. The others are electromagnetic waves."),
  mcq(110, "Heat Energy", "simple", "By which process does heat reach the earth from the sun?", ["Conduction", "Convection", "Evaporation", "Radiation"], 3, "Radiation does not need a medium, so it can cross empty space."),
  mcq(111, "Heat Energy", "average", "How much heat is needed to raise the temperature of 2 kg of water by 10 °C? [Specific heat capacity of water = 4200 J kg⁻¹ K⁻¹]", ["8 400 J", "42 000 J", "84 000 J", "840 000 J"], 2, "Q = mcθ = 2 × 4200 × 10 = 84 000 J."),
  mcq(112, "Work, Energy and Power", "average", "A boy of mass 50 kg climbs a 6 m stair in 10 s. What power does he develop? [g = 10 m s⁻²]", ["30 W", "300 W", "3 000 W", "30 000 W"], 1, "Work = mgh = 50 × 10 × 6 = 3 000 J. Power = 3 000 ÷ 10 = 300 W."),
  mcq(113, "Work, Energy and Power", "simple", "What is the kinetic energy of a 4 kg object moving at 5 m s⁻¹?", ["10 J", "20 J", "50 J", "100 J"], 2, "½mv² = ½ × 4 × 25 = 50 J."),

  theory(101, "Current Electricity", "average", "Use the circuit in the diagram. Ignore the resistance of the battery and the ammeter.\n(a) Calculate the total resistance. (2 marks)\n(b) Calculate the current through the 2 Ω resistor. (2 marks)\n(c) Calculate the power used by the 4 Ω resistor. (2 marks)", 6, "(a) R = 2 + 4 [1] = 6 Ω [1].\n(b) I = 12 ÷ 6 [1] = 2 A [1]. The current is the same everywhere in a series circuit.\n(c) P = I²R = 2² × 4 [1] = 16 W [1].", CIRCUIT),
  theory(102, "Motion Graphs", "average", "The graph shows the motion of a car.\n(a) Describe the motion in each of the three parts. (3 marks)\n(b) Calculate the deceleration in the last part. (2 marks)\n(c) Calculate the average speed for the whole journey. (3 marks)", 8, "(a) 0–5 s: uniform acceleration [1]. 5–15 s: constant velocity [1]. 15–20 s: uniform deceleration [1].\n(b) 20 ÷ 5 [1] = 4 m s⁻² [1].\n(c) Distance = ½ × (20 + 10) × 20 = 300 m [2]. Average speed = 300 ÷ 20 = 15 m s⁻¹ [1].", VT),
];
