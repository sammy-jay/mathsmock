import { diagram, write } from "@/lib/bank/write";
import { SUBJECTS } from "@/lib/subjects";

const { mcq, theory } = write(SUBJECTS.mathematics, "MTH");

const TRIANGLE = diagram("right-triangle", 560, 360, "Right-angled triangle ABC with the right angle at B. AB is 8 cm, BC is 6 cm and the angle at A is marked θ.");
const PARALLEL = diagram("parallel-lines", 560, 360, "Two parallel lines cut by a sloping line. At the upper line the marked angle is 65°. At the lower line the angle marked x lies on the same side of the sloping line, between the two parallel lines.");
const CIRCLE = diagram("circle-angles", 480, 440, "Circle with centre O. A and B are on the circle and angle AOB at the centre is 110°. C is on the circle on the major arc, and angle ACB is marked y.");
const PIE = diagram("pie-chart", 560, 400, "Pie chart of how 72 students travel to school. Walk is 150°, bus is 120°, and car and bicycle fill the rest. Bicycle is 40°.");
const BARS = diagram("bar-chart", 640, 400, "Bar chart of the number of goals scored in matches. 0 goals in 3 matches, 1 goal in 5, 2 goals in 6, 3 goals in 4 and 4 goals in 2.");
const LADDER = diagram("elevation", 600, 360, "A person at point P, 40 m from the foot F of a mast. The angle of elevation of the top T of the mast from P is 45°.");

export const moreMathematicsQuestions = [
  mcq(101, "Equations and Inequalities", "simple", "Solve 5x − 7 = 2x + 8.", ["1/3", "3", "5", "15"], 2, "5x − 2x = 8 + 7, so 3x = 15 and x = 5."),
  mcq(102, "Equations and Inequalities", "average", "Solve the simultaneous equations 2x + y = 11 and x − y = 1.", ["x = 4, y = 3", "x = 3, y = 4", "x = 5, y = 1", "x = 3, y = 2"], 0, "Adding the equations gives 3x = 12, so x = 4. Then y = 4 − 1 = 3."),
  mcq(103, "Equations and Inequalities", "average", "Solve 3 − 2x < 11.", ["x < −4", "x > −4", "x < 4", "x > 4"], 1, "−2x < 8. Dividing by −2 reverses the sign, so x > −4."),
  mcq(104, "Equations and Inequalities", "average", "Find the roots of x² − 5x + 6 = 0.", ["−2 and −3", "1 and 6", "2 and 3", "−1 and 6"], 2, "x² − 5x + 6 = (x − 2)(x − 3), so x = 2 or x = 3."),
  mcq(105, "Equations and Inequalities", "challenging", "Make r the subject of the formula V = ⅓πr²h.", ["r = 3V/(πh)", "r = √(3V/(πh))", "r = √(V/(3πh))", "r = √(3πh/V)"], 1, "3V = πr²h, so r² = 3V/(πh) and r = √(3V/(πh))."),

  mcq(106, "Geometry", "simple", "Find the angle marked x in the diagram.", ["25°", "65°", "115°", "125°"], 2, "The two angles lie between the parallel lines on the same side of the third line, so they add up to 180°. x = 180° − 65° = 115°.", PARALLEL),
  mcq(107, "Geometry", "average", "O is the centre of the circle. Find the angle marked y.", ["55°", "70°", "110°", "125°"], 0, "The angle at the centre is twice the angle at the circumference on the same arc. y = 110° ÷ 2 = 55°.", CIRCLE),
  mcq(108, "Geometry", "average", "What is the sum of the interior angles of a hexagon?", ["540°", "720°", "900°", "1080°"], 1, "(n − 2) × 180° = 4 × 180° = 720°."),
  mcq(109, "Geometry", "average", "Each exterior angle of a regular polygon is 40°. How many sides does it have?", ["6", "8", "9", "10"], 2, "360° ÷ 40° = 9."),
  mcq(110, "Geometry", "challenging", "What is the gradient of the line joining (−1, 2) and (3, 10)?", ["1/2", "2", "3", "4"], 1, "Gradient = (10 − 2) ÷ (3 − (−1)) = 8 ÷ 4 = 2."),

  mcq(111, "Trigonometry", "simple", "Use the triangle to find the length of AC.", ["7 cm", "10 cm", "14 cm", "28 cm"], 1, "By Pythagoras, AC² = 8² + 6² = 64 + 36 = 100, so AC = 10 cm.", TRIANGLE),
  mcq(112, "Trigonometry", "average", "Use the triangle to find sin θ.", ["3/5", "4/5", "3/4", "5/3"], 0, "AC = 10 cm by Pythagoras. sin θ = opposite ÷ hypotenuse = 6/10 = 3/5.", TRIANGLE),
  mcq(113, "Trigonometry", "average", "Find the height of the mast in the diagram. Ignore the person’s height.", ["20 m", "40 m", "57 m", "80 m"], 1, "tan 45° = TF ÷ 40 and tan 45° = 1, so TF = 40 m.", LADDER),
  mcq(114, "Trigonometry", "challenging", "If cos θ = 5/13 and θ is acute, what is tan θ?", ["5/12", "12/13", "12/5", "13/5"], 2, "The third side is √(13² − 5²) = 12, so tan θ = 12/5."),
  mcq(115, "Trigonometry", "challenging", "A ship sails 6 km due east, then 6 km due north. What is its bearing from the starting point?", ["030°", "045°", "060°", "090°"], 1, "The two distances are equal, so the direction is halfway between north and east: 045°."),

  mcq(116, "Mensuration", "simple", "Find the area of a circle of radius 7 cm. [Take π = 22/7]", ["22 cm²", "44 cm²", "154 cm²", "616 cm²"], 2, "πr² = 22/7 × 7 × 7 = 154 cm²."),
  mcq(117, "Mensuration", "average", "A cylinder has a base radius of 7 cm and a height of 10 cm. Find its volume. [Take π = 22/7]", ["220 cm³", "440 cm³", "1 540 cm³", "3 080 cm³"], 2, "πr²h = 22/7 × 49 × 10 = 1 540 cm³."),
  mcq(118, "Mensuration", "challenging", "An arc of a circle of radius 21 cm subtends 60° at the centre. Find the length of the arc. [Take π = 22/7]", ["11 cm", "22 cm", "44 cm", "231 cm"], 1, "60/360 × 2 × 22/7 × 21 = 1/6 × 132 = 22 cm."),

  mcq(119, "Statistics", "simple", "Find the median of 7, 3, 9, 4, 12, 5, 8.", ["4", "7", "8", "9"], 1, "In order: 3, 4, 5, 7, 8, 9, 12. The middle value is 7."),
  mcq(120, "Statistics", "average", "The pie chart shows how 72 students travel to school. How many walk?", ["15", "24", "30", "36"], 2, "150/360 × 72 = 30.", PIE),
  mcq(121, "Statistics", "average", "The bar chart shows the goals scored in each match of a season. What is the mode?", ["1 goal", "2 goals", "3 goals", "6 goals"], 1, "The tallest bar is for 2 goals, which happened in 6 matches.", BARS),
  mcq(122, "Statistics", "challenging", "Use the bar chart to find the mean number of goals in a match.", ["1.50", "1.85", "2.00", "3.70"], 1, "There were 3 + 5 + 6 + 4 + 2 = 20 matches and 0 + 5 + 12 + 12 + 8 = 37 goals. 37 ÷ 20 = 1.85.", BARS),

  mcq(123, "Probability", "simple", "A fair die is thrown once. What is the probability of getting a prime number?", ["1/6", "1/3", "1/2", "2/3"], 2, "The primes on a die are 2, 3 and 5. 3/6 = 1/2."),
  mcq(124, "Probability", "average", "A bag has 4 red and 6 blue balls. Two are taken out one after the other without being put back. What is the probability that both are red?", ["2/15", "4/25", "2/5", "3/25"], 0, "4/10 × 3/9 = 12/90 = 2/15."),
  mcq(125, "Probability", "average", "The probability that it rains tomorrow is 0.35. What is the probability that it does not rain?", ["0.35", "0.55", "0.65", "0.75"], 2, "1 − 0.35 = 0.65."),
  mcq(126, "Probability", "challenging", "Two fair coins are tossed. What is the probability of getting at least one head?", ["1/4", "1/2", "2/3", "3/4"], 3, "The only outcome without a head is two tails, with probability 1/4. 1 − 1/4 = 3/4."),

  theory(101, "Statistics", "average", "The pie chart shows how 72 students travel to school.\n(a) Calculate the angle for the students who travel by car. (2 marks)\n(b) How many students travel by bus? (2 marks)\n(c) What percentage of the students cycle? Give your answer to one decimal place. (2 marks)", 6, "(a) 360° − (150° + 120° + 40°) [1] = 50° [1].\n(b) 120/360 × 72 [1] = 24 [1].\n(c) 40/360 × 100 [1] = 11.1% [1].", PIE),
  theory(102, "Trigonometry", "challenging", "Use triangle ABC in the diagram.\n(a) Calculate AC. (2 marks)\n(b) Calculate the angle θ, correct to the nearest degree. (3 marks)\n(c) Find the area of the triangle. (2 marks)", 7, "(a) AC² = 8² + 6² [1], AC = 10 cm [1].\n(b) tan θ = 6/8 = 0.75 [1], θ = tan⁻¹ 0.75 [1] = 37° [1].\n(c) ½ × 8 × 6 [1] = 24 cm² [1].", TRIANGLE),
];
