import { biologyQuestions } from "@/lib/bank/biology";
import { chemistryQuestions } from "@/lib/bank/chemistry";
import { englishQuestions } from "@/lib/bank/english";
import { moreMathematicsQuestions } from "@/lib/bank/mathematics";
import { morePhysicsQuestions } from "@/lib/bank/physics";
import { withLevels } from "@/lib/bank/levels";
import { accountingPapers } from "@/lib/bank/papers/accounting";
import { agriculturePapers } from "@/lib/bank/papers/agriculture";
import { artsPapers } from "@/lib/bank/papers/arts";
import { biologyPapers } from "@/lib/bank/papers/biology";
import { businessPapers } from "@/lib/bank/papers/business";
import { chemistryPapers } from "@/lib/bank/papers/chemistry";
import { christianPapers } from "@/lib/bank/papers/christian";
import { citizenshipPapers } from "@/lib/bank/papers/citizenship";
import { commercePapers } from "@/lib/bank/papers/commerce";
import { digitalPapers } from "@/lib/bank/papers/digital";
import { economicsPapers } from "@/lib/bank/papers/economics";
import { englishPapers } from "@/lib/bank/papers/english";
import { furtherMathematicsPapers } from "@/lib/bank/papers/furtherMathematics";
import { geographyPapers } from "@/lib/bank/papers/geography";
import { governmentPapers } from "@/lib/bank/papers/government";
import { healthPapers } from "@/lib/bank/papers/health";
import { historyPapers } from "@/lib/bank/papers/history";
import { intermediateSciencePapers } from "@/lib/bank/papers/intermediateScience";
import { islamicPapers } from "@/lib/bank/papers/islamic";
import { literaturePapers } from "@/lib/bank/papers/literature";
import { mathematicsPapers } from "@/lib/bank/papers/mathematics";
import { physicsPapers } from "@/lib/bank/papers/physics";
import { socialPapers } from "@/lib/bank/papers/social";
import { workedFurtherMathematics } from "@/lib/bank/worked/furtherMathematics";
import { workedMathematics } from "@/lib/bank/worked/mathematics";
import { workedAccounting, workedBusiness, workedCommerce, workedEconomics } from "@/lib/bank/worked/money";
import { workedAgriculture, workedChemistry, workedDigital, workedGeography, workedIntermediateScience, workedPhysics } from "@/lib/bank/worked/sciences";
import { FURTHER_MATH_TOPICS, PHYSICS_TOPICS, SUBJECTS } from "@/lib/subjects";
import type { Difficulty, Question, QuestionType } from "@/lib/types";

const SUBJECT = SUBJECTS.mathematics;

type QuestionInput = {
  id: string;
  subject: string;
  type: QuestionType;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  working: string;
  marks?: number;
};

function makeQuestion(input: QuestionInput): Question {
  return { ...input, active: true };
}

function mcq(
  id: string,
  topic: string,
  difficulty: Difficulty,
  prompt: string,
  options: string[],
  correctIndex: number,
  working: string,
): Question {
  return makeQuestion({
    id,
    subject: SUBJECT,
    type: "mcq",
    topic,
    difficulty,
    prompt,
    options,
    correctIndex,
    working,
  });
}

function physicsMcq(
  id: string,
  topic: string,
  difficulty: Difficulty,
  prompt: string,
  options: string[],
  correctIndex: number,
  working: string,
): Question {
  return makeQuestion({
    id,
    subject: SUBJECTS.physics,
    type: "mcq",
    topic,
    difficulty,
    prompt,
    options,
    correctIndex,
    working,
  });
}

function furtherMathMcq(
  id: string,
  topic: string,
  difficulty: Difficulty,
  prompt: string,
  options: string[],
  correctIndex: number,
  working: string,
): Question {
  return makeQuestion({
    id,
    subject: SUBJECTS.furtherMathematics,
    type: "mcq",
    topic,
    difficulty,
    prompt,
    options,
    correctIndex,
    working,
  });
}

function theory(
  id: string,
  topic: string,
  difficulty: Difficulty,
  prompt: string,
  marks: number,
  working: string,
): Question {
  return makeQuestion({
    id,
    subject: SUBJECTS.physics,
    type: "theory",
    topic,
    difficulty,
    prompt,
    marks,
    working,
  });
}

const mathematicsQuestions = [
  mcq("MTH001", "Indices", "challenging", "Simplify ((x⁻²y³)⁻²) ÷ (x³y⁻¹), giving your answer with positive indices.", ["x/y⁵", "x/y⁷", "x⁷/y⁵", "1/(x⁷y⁵)"], 0, "(x⁻²y³)⁻² = x⁴y⁻⁶. Dividing by x³y⁻¹ gives x⁴⁻³y⁻⁶⁻⁽⁻¹⁾ = xy⁻⁵ = x/y⁵."),
  mcq("MTH002", "Indices", "simple", "If 3²ˣ⁻¹ = 81, what is the value of x?", ["2", "5/2", "3", "4"], 1, "81 = 3⁴, so 2x − 1 = 4 and x = 5/2."),
  mcq("MTH003", "Indices", "challenging", "Evaluate (16³⁄⁴ × 8²⁄³) ÷ 4¹⁄².", ["8", "16", "24", "32"], 1, "16³⁄⁴ = 8, 8²⁄³ = 4, and 4¹⁄² = 2. Thus (8 × 4) ÷ 2 = 16."),
  mcq("MTH004", "Indices", "challenging", "Solve 2ˣ⁺¹ × 4ˣ⁻¹ = 32.", ["x = 1", "x = 2", "x = 3", "x = 5/3"], 1, "Write 4 as 2²: 2ˣ⁺¹ × 2²ˣ⁻² = 2³ˣ⁻¹ = 2⁵. Hence 3x − 1 = 5 and x = 2."),
  mcq("MTH005", "Logarithms", "challenging", "Given log₂(x − 1) + log₂(x − 3) = 3, find x.", ["−1", "3", "5", "7"], 2, "The domain requires x > 3. Combine logs: (x − 1)(x − 3) = 8, giving x² − 4x − 5 = 0. The valid root is x = 5."),
  mcq("MTH006", "Logarithms", "average", "Evaluate log₃ 54 − log₃ 2 + log₃ 3.", ["2", "3", "4", "log₃ 55"], 2, "Combine: log₃(54 × 3 ÷ 2) = log₃81 = 4."),
  mcq("MTH007", "Fractions & Decimals", "challenging", "Evaluate (0.0048 × 3.5 × 10⁶) ÷ (0.0007 × 10⁴).", ["2.4", "24", "240", "2,400"], 3, "Numerator = 16,800 and denominator = 7, so the value is 2,400."),
  mcq("MTH008", "Fractions & Decimals", "simple", "A tank is ⅗ full. After 18 litres are added it is ⁹⁄₁₀ full. Find the tank's capacity.", ["45 L", "54 L", "60 L", "90 L"], 2, "The added 18 L is ⁹⁄₁₀ − ⅗ = ³⁄₁₀ of the tank. Capacity = 18 × 10/3 = 60 L."),
  mcq("MTH009", "Number Bases", "challenging", "Find the value of 231₄ + 132₄, giving your answer in base four.", ["1013₄", "1023₄", "1003₄", "1033₄"], 1, "Convert to base ten: 231₄ = 45 and 132₄ = 30. Their sum is 75 = 1×64 + 0×16 + 2×4 + 3, or 1023₄."),
  mcq("MTH010", "Number Bases", "challenging", "Evaluate 324₅ − 43₅, giving your answer in base five.", ["211₅", "221₅", "231₅", "241₅"], 2, "324₅ = 89 and 43₅ = 23 in base ten. Their difference is 66 = 2×25 + 3×5 + 1, or 231₅."),
  mcq("MTH011", "Percentages", "challenging", "An item is discounted by 20%, then the reduced price is increased by 15%. What is the overall percentage change from the original price?", ["8% decrease", "5% decrease", "5% increase", "8% increase"], 0, "The final multiplier is 0.80 × 1.15 = 0.92, so the final price is 8% below the original."),
  mcq("MTH012", "Percentages", "average", "A population falls by 12% in one year and then rises by 12% the next year. Compared with the original population, the final population is:", ["unchanged", "1.44% lower", "1.44% higher", "0.12% lower"], 1, "The multiplier is 0.88 × 1.12 = 0.9856, which is 1.44% below the original."),
  mcq("MTH013", "Ratio & Proportion", "challenging", "A recipe uses flour and sugar in the ratio 7:3. After adding 400 g of sugar, the ratio becomes 7:5. How much flour was there originally?", ["1,200 g", "1,400 g", "1,600 g", "2,000 g"], 1, "Let the original amounts be 7k and 3k. Then 7k/(3k + 400) = 7/5, so 35k = 21k + 2,800 and k = 200. Flour = 1,400 g."),
  mcq("MTH014", "Ratio & Proportion", "challenging", "A map uses scale 1:50,000. A route is 7.6 cm on the map. A cyclist covers the real distance in 24 minutes. Find the cyclist's speed in km/h.", ["8.5 km/h", "9.5 km/h", "10.5 km/h", "12.5 km/h"], 1, "Real distance = 7.6 × 50,000 cm = 3.8 km. Time = 0.4 h, so speed = 3.8/0.4 = 9.5 km/h."),
  mcq("MTH015", "Modular Arithmetic", "challenging", "Find the least positive remainder when 7⁴⁵ is divided by 10.", ["1", "3", "7", "9"], 2, "The units digits of powers of 7 repeat 7, 9, 3, 1 every four powers. Since 45 ≡ 1 (mod 4), the units digit is 7."),
  mcq("MTH016", "Modular Arithmetic", "simple", "A number leaves remainder 4 when divided by 7. What remainder does three times the number leave when divided by 7?", ["3", "4", "5", "6"], 2, "If n ≡ 4 (mod 7), then 3n ≡ 12 ≡ 5 (mod 7)."),
  mcq("MTH017", "Compound Interest", "challenging", "An investment of ₦80,000 earns 10% compound interest for 2 years. A 5% tax is charged on the interest earned. What is the final amount after tax?", ["₦94,400", "₦95,240", "₦95,960", "₦97,520"], 2, "Gross amount = ₦80,000 × 1.1² = ₦96,800; interest = ₦16,800. Tax = ₦840. Final amount = ₦95,960."),
  mcq("MTH018", "Compound Interest", "average", "A sum doubles in 6 years at compound interest. What is the annual rate, to the nearest whole percent?", ["10%", "12%", "13%", "16%"], 1, "2 = (1 + r)⁶, so r = 2^(1/6) − 1 ≈ 0.1225, or about 12%."),
  mcq("MTH019", "Investment", "challenging", "A trader marks goods 40% above cost, then gives a 15% discount on the marked price. What is the profit percentage?", ["15%", "19%", "21%", "25%"], 1, "If cost is 100, marked price is 140. After 15% discount, sale price is 119. Profit = 19%."),
  mcq("MTH020", "Investment", "simple", "A merchant sells an item for ₦18,000 at a 10% loss. At what price must it be sold to make a 20% profit?", ["₦21,600", "₦22,000", "₦24,000", "₦25,200"], 2, "Cost price = 18,000/0.9 = ₦20,000. A 20% profit requires ₦20,000 × 1.2 = ₦24,000."),
  mcq("MTH021", "Sets", "challenging", "In a group of 80, 46 study Physics, 38 study Chemistry and 12 study neither. How many study both subjects?", ["12", "16", "18", "22"], 1, "The union is 80 − 12 = 68. By inclusion-exclusion, intersection = 46 + 38 − 68 = 16."),
  mcq("MTH022", "Types of Numbers", "average", "Which is the smallest positive integer n for which √(180n) is an integer?", ["5", "10", "15", "20"], 0, "180 = 2² × 3² × 5. Multiplying by 5 makes every prime exponent even: 180×5 = 900, whose square root is 30."),
  mcq("MTH101", "Indices", "challenging", "If 5ˣ = 8 and 2ʸ = 25, find 5²ˣ ÷ 2²ʸ.", ["8/25", "64/625", "25/64", "625/64"], 1, "5²ˣ = (5ˣ)² = 64 and 2²ʸ = (2ʸ)² = 625, so the quotient is 64/625."),
  mcq("MTH102", "Indices", "challenging", "Solve 9ˣ⁻¹ = 27²ˣ⁻³.", ["x = 7/4", "x = 5/2", "x = 3", "x = 4"], 0, "Write both sides in base 3: 3²ˣ⁻² = 3⁶ˣ⁻⁹. Thus 2x − 2 = 6x − 9, giving x = 7/4."),
  mcq("MTH103", "Logarithms", "challenging", "If log₁₀2 = 0.3010, evaluate log₁₀(0.008).", ["−2.0970", "−2.9030", "−1.6990", "2.9030"], 0, "0.008 = 8×10⁻³, so log(0.008) = 3log2 − 3 = 0.9030 − 3 = −2.0970."),
  mcq("MTH104", "Logarithms", "challenging", "Solve log₂x + log₂(x − 2) = 3.", ["2", "4", "−2", "6"], 1, "Domain x > 2. Combine to x(x−2)=8, so x²−2x−8=0, giving x=4 as the valid root."),
  mcq("MTH105", "Fractions & Decimals", "challenging", "A number is increased by ⅓ of itself and then decreased by ¼ of the new value. The final result is 40. Find the original number.", ["36", "40", "45", "48"], 1, "The net multiplier is 4/3 × 3/4 = 1, so the original number is 40."),
  mcq("MTH106", "Fractions & Decimals", "challenging", "Evaluate (1.2̅ + 0.16̅) ÷ 0.5.", ["25/18", "5/3", "25/9", "2"], 2, "1.2̅ = 11/9 and 0.16̅ = 1/6. Their sum is 25/18; dividing by 1/2 gives 25/9."),
  mcq("MTH107", "Number Bases", "challenging", "The base-ten number 68 is written as 2a3₅. Find digit a.", ["1", "2", "3", "4"], 2, "2a3₅ = 2×25 + 5a + 3 = 53 + 5a. Set this equal to 68: a = 3."),
  mcq("MTH108", "Number Bases", "challenging", "Convert 110101₂ to base eight.", ["55₈", "65₈", "53₈", "75₈"], 1, "Group binary digits in threes from the right: 110 101, which gives 6 and 5, so 65₈."),
  mcq("MTH109", "Percentages", "challenging", "After a 20% discount and a further 10% discount, an item sells for ₦14,400. Find its original marked price.", ["₦18,000", "₦20,000", "₦21,600", "₦24,000"], 1, "The final price is 0.8×0.9 = 0.72 of the original. Original = 14,400/0.72 = ₦20,000."),
  mcq("MTH110", "Percentages", "challenging", "A salary rises by 8%, then by 5%. What single percentage increase is equivalent?", ["13%", "13.4%", "13.5%", "14%"], 1, "Equivalent multiplier = 1.08 × 1.05 = 1.134, an increase of 13.4%."),
  mcq("MTH111", "Ratio & Proportion", "challenging", "The ratio of boys to girls is 5:7. After 8 boys leave and 4 girls join, the ratio becomes 3:5. How many students were there originally?", ["120", "156", "168", "192"], 1, "Let numbers be 5k and 7k. (5k−8)/(7k+4)=3/5 gives 25k−40=21k+12, so k=13; total=156."),
  mcq("MTH112", "Ratio & Proportion", "challenging", "A car uses 8 litres of fuel for every 100 km. Fuel consumption rises by 12.5%. How many litres are needed for a 350 km journey at the new rate?", ["28 L", "30 L", "31.5 L", "35 L"], 2, "New rate = 8×1.125 = 9 L per 100 km. For 350 km: 9×3.5 = 31.5 L."),
  mcq("MTH113", "Modular Arithmetic", "challenging", "Find the remainder when 3²⁰ + 4²⁰ is divided by 5.", ["0", "1", "2", "4"], 2, "Modulo 5, 3⁴ ≡ 1 and 4⁴ ≡ 1. Thus each twentieth power is 1 and the sum leaves remainder 2."),
  mcq("MTH114", "Modular Arithmetic", "challenging", "A positive integer leaves remainder 2 when divided by 5 and remainder 3 when divided by 7. What is the least such integer?", ["17", "22", "27", "32"], 0, "Numbers congruent to 2 mod 5 include 2, 7, 12, 17, 22, 27...; 17 leaves remainder 3 when divided by 7."),
  mcq("MTH115", "Compound Interest", "challenging", "An amount grows to ₦72,600 after 2 years at 10% compound interest per annum. What was the principal?", ["₦55,000", "₦60,000", "₦65,000", "₦66,000"], 1, "Principal = 72,600 ÷ 1.21 = ₦60,000."),
  mcq("MTH116", "Compound Interest", "challenging", "₦50,000 is invested at 8% compound interest for 3 years. Find the interest earned, to the nearest naira.", ["₦12,000", "₦12,487", "₦62,487", "₦64,000"], 1, "Interest = 50,000[(1.08)³−1] = ₦12,487.04, or ₦12,487."),
  mcq("MTH117", "Investment", "challenging", "A shop gives a 12% discount and still makes a 10% profit. If the cost price is ₦22,000, what was the marked price?", ["₦25,000", "₦27,500", "₦28,000", "₦30,000"], 1, "Selling price = 1.1×22,000 = ₦24,200. This is 88% of the marked price, so marked price = ₦27,500."),
  mcq("MTH118", "Investment", "challenging", "A trader mixes 20 kg of rice costing ₦900/kg with 30 kg costing ₦1,200/kg. At what price per kg must the mixture be sold for a 15% profit?", ["₦1,173", "₦1,230", "₦1,242", "₦1,320"], 2, "Total cost = ₦54,000; average cost = ₦1,080/kg. Add 15%: 1,080×1.15 = ₦1,242."),
  mcq("MTH119", "Sets", "challenging", "In a survey of 120 students, 68 like football, 57 like athletics and 20 like neither. How many like both?", ["15", "20", "25", "30"], 2, "The union is 120−20=100. Intersection = 68+57−100=25."),
  mcq("MTH120", "Sets", "challenging", "If n(A)=24, n(B)=19 and n(A∪B)=35, find n(A′∩B′) in a universal set of 50 elements.", ["10", "15", "20", "25"], 1, "n(A′∩B′) is outside the union: 50−35=15."),
  mcq("MTH121", "Types of Numbers", "challenging", "The HCF of two integers is 12 and their LCM is 420. One integer is 60. Find the other.", ["72", "84", "96", "120"], 1, "For positive integers, product = HCF×LCM. Other integer = (12×420)/60 = 84."),
  mcq("MTH122", "Types of Numbers", "challenging", "Find the smallest positive integer by which 756 must be divided to leave a perfect square.", ["3", "7", "21", "42"], 2, "756 = 2²×3³×7. Divide by 3×7=21, leaving 36, a perfect square."),
];

const physicsMcqQuestions = [
  physicsMcq("PHY-M001", PHYSICS_TOPICS[0], "simple", "Which is an SI base quantity?", ["Force", "Energy", "Electric current", "Pressure"], 2, "Electric current is an SI base quantity. Force, energy, and pressure are derived quantities."),
  physicsMcq("PHY-M002", PHYSICS_TOPICS[0], "average", "A force of 12 N acts on a body for 0.5 s. What is the impulse delivered?", ["6 N s", "12 N s", "24 N s", "0.24 N s"], 0, "Impulse = force × time = 12 × 0.5 = 6 N s."),
  physicsMcq("PHY-M003", PHYSICS_TOPICS[1], "challenging", "A student walks 6 m east, then 8 m north. What are the magnitude and direction of the displacement from the start?", ["14 m, 53° north of east", "10 m, 53° north of east", "10 m, 37° north of east", "2 m, 37° north of east"], 1, "The perpendicular sides give displacement √(6²+8²)=10 m; tan θ = 8/6, so θ ≈ 53° north of east."),
  physicsMcq("PHY-M004", PHYSICS_TOPICS[1], "average", "Which pair contains one scalar and one vector, in that order?", ["Velocity and speed", "Distance and displacement", "Force and mass", "Acceleration and time"], 1, "Distance is scalar; displacement has magnitude and direction, so it is a vector."),
  physicsMcq("PHY-M005", PHYSICS_TOPICS[2], "challenging", "A length is recorded as (12.4 ± 0.1) cm. What is the percentage uncertainty?", ["0.08%", "0.81%", "1.24%", "8.1%"], 1, "Percentage uncertainty = (0.1/12.4)×100% ≈ 0.81%."),
  physicsMcq("PHY-M006", PHYSICS_TOPICS[2], "average", "A vernier caliper has a least count of 0.01 cm. Its main-scale reading is 2.30 cm and its 6th vernier division coincides. What is the measured length?", ["2.06 cm", "2.30 cm", "2.36 cm", "2.90 cm"], 2, "Reading = main scale + (vernier division × least count) = 2.30 + 6×0.01 = 2.36 cm."),
  physicsMcq("PHY-M007", PHYSICS_TOPICS[3], "challenging", "If period T is proportional to length Lᵃ and acceleration due to gravity gᵇ, which values of a and b make the relation dimensionally consistent?", ["a=1, b=−1", "a=1/2, b=−1/2", "a=−1/2, b=1/2", "a=1, b=1"], 1, "The dimensions are [T]=[L]ᵃ[LT⁻²]ᵇ. Equating powers gives a+b=0 and −2b=1, hence b=−1/2 and a=1/2."),
  physicsMcq("PHY-M008", PHYSICS_TOPICS[3], "average", "Which expression has the dimensions of pressure?", ["MLT⁻²", "ML⁻¹T⁻²", "ML²T⁻²", "M⁻¹LT⁻²"], 1, "Pressure = force/area = (MLT⁻²)/L² = ML⁻¹T⁻²."),
  physicsMcq("PHY-M009", PHYSICS_TOPICS[4], "challenging", "A car travels 90 km at 60 km/h and returns over the same route at 45 km/h. What is its average speed for the whole journey?", ["50 km/h", "51.4 km/h", "52.5 km/h", "55 km/h"], 1, "Total distance = 180 km. Total time = 90/60 + 90/45 = 3.5 h. Average speed = 180/3.5 ≈ 51.4 km/h."),
  physicsMcq("PHY-M010", PHYSICS_TOPICS[4], "average", "A runner completes one lap of a 400 m track in 80 s. What are the average speed and magnitude of average velocity for the lap?", ["5 m/s and 5 m/s", "5 m/s and 0 m/s", "0 m/s and 5 m/s", "0 m/s and 0 m/s"], 1, "Average speed = 400/80 = 5 m/s. The runner ends where they started, so displacement and average velocity are zero."),
  physicsMcq("PHY-M011", PHYSICS_TOPICS[5], "challenging", "A body moving at 4 m/s accelerates uniformly at 3 m/s² for 6 s. How far does it travel?", ["42 m", "66 m", "78 m", "90 m"], 2, "s = ut + ½at² = 4×6 + ½×3×36 = 24 + 54 = 78 m."),
  physicsMcq("PHY-M012", PHYSICS_TOPICS[5], "simple", "A cyclist increases speed from 5 m/s to 17 m/s in 4 s. What is the acceleration?", ["2 m/s²", "3 m/s²", "4 m/s²", "5.5 m/s²"], 1, "a=(v−u)/t=(17−5)/4=3 m/s²."),
  physicsMcq("PHY-M013", PHYSICS_TOPICS[6], "challenging", "A velocity–time graph is a straight line from 2 m/s at t=0 to 14 m/s at t=6 s. Find the displacement in those 6 seconds.", ["36 m", "42 m", "48 m", "84 m"], 2, "Displacement is the area under the graph: average velocity × time = ((2+14)/2)×6 = 48 m."),
  physicsMcq("PHY-M014", PHYSICS_TOPICS[6], "average", "On a displacement–time graph, what does the gradient represent?", ["Acceleration", "Distance", "Velocity", "Force"], 2, "Gradient is change in displacement divided by time, which is velocity."),
  physicsMcq("PHY-M015", PHYSICS_TOPICS[7], "challenging", "A 6 kg block is pulled horizontally by 28 N. If the frictional force is 10 N, what is its acceleration?", ["2 m/s²", "3 m/s²", "4.7 m/s²", "6.3 m/s²"], 1, "Resultant force = 28−10 = 18 N. Acceleration = F/m = 18/6 = 3 m/s²."),
  physicsMcq("PHY-M016", PHYSICS_TOPICS[7], "average", "For a small sphere falling steadily through a viscous liquid, which statement is correct?", ["Its weight is zero", "Resultant force is zero", "Viscous drag is zero", "It has zero speed"], 1, "At terminal speed, drag plus upthrust balance weight, so resultant force and acceleration are zero."),
  physicsMcq("PHY-M017", PHYSICS_TOPICS[8], "challenging", "A metal block of mass 540 g has dimensions 5 cm × 3 cm × 4 cm. What is its density in kg/m³?", ["900", "2,700", "9,000", "27,000"], 2, "Volume = 60 cm³. Density = 540/60 = 9 g/cm³ = 9,000 kg/m³."),
  physicsMcq("PHY-M018", PHYSICS_TOPICS[8], "average", "An object has density 0.75 g/cm³. What fraction of its volume is submerged when it floats in water?", ["1/4", "1/2", "3/4", "4/3"], 2, "For a floating object, submerged fraction = object density/fluid density = 0.75/1 = 3/4."),
  physicsMcq("PHY-M019", PHYSICS_TOPICS[9], "challenging", "A 2 kg object accelerates from rest at 3 m/s² for 4 s. Find its final momentum and the impulse that caused the change.", ["12 kg m/s and 12 N s", "24 kg m/s and 24 N s", "24 kg m/s and 12 N s", "48 kg m/s and 24 N s"], 1, "Final speed = at = 12 m/s. Momentum = mv = 24 kg m/s; impulse equals change in momentum, also 24 N s."),
  physicsMcq("PHY-M020", PHYSICS_TOPICS[9], "challenging", "A 400 g object has volume 500 cm³. It is placed in a liquid of density 0.9 g/cm³. What happens when released?", ["It sinks because its density is 1.25 g/cm³", "It floats with 8/9 of its volume submerged", "It floats with 4/9 of its volume submerged", "It remains suspended because the densities are equal"], 1, "Object density = 400/500 = 0.8 g/cm³, less than the liquid density, so it floats. Submerged fraction = 0.8/0.9 = 8/9."),
];

const physicsTheoryQuestions = [
  theory("PHY-T001", PHYSICS_TOPICS[0], "simple", "Define a physical quantity and distinguish between a base quantity and a derived quantity. Give two examples of each.", 4, "A physical quantity is a measurable property expressed as a number and unit. Base quantities are independent (e.g. length, mass, time); derived quantities are combinations of base quantities (e.g. speed, force)."),
  theory("PHY-T002", PHYSICS_TOPICS[1], "challenging", "A hiker walks 9 km due east, then 12 km due north in 3 hours. Calculate the total distance, displacement (magnitude and direction), average speed, and average velocity.", 6, "Distance = 21 km. Displacement = √(9²+12²)=15 km at tan⁻¹(12/9)≈53.1° north of east. Average speed = 21/3=7 km/h. Average velocity = 15/3=5 km/h in the displacement direction."),
  theory("PHY-T003", PHYSICS_TOPICS[2], "average", "Describe how you would measure the diameter of a thin wire accurately using a micrometer screw gauge. State two precautions and how repeated readings improve reliability.", 5, "Use a zero check, place the wire gently between anvil and spindle, tighten with the ratchet, read the sleeve and thimble, and apply zero correction. Measure at several positions and orientations; average reduces random error. Avoid overtightening and parallax."),
  theory("PHY-T004", PHYSICS_TOPICS[3], "challenging", "Using dimensional analysis, test whether v² = u² + 2as is dimensionally consistent. State one limitation of dimensional analysis.", 5, "Each velocity-squared term has dimensions L²T⁻². Acceleration×distance has LT⁻²×L = L²T⁻², so dimensions match. Dimensional analysis cannot establish numerical constants or prove an equation is physically correct."),
  theory("PHY-T005", PHYSICS_TOPICS[4], "challenging", "Explain the difference between distance and displacement, and between speed and velocity. A student completes 3 laps of a 250 m track in 5 minutes and finishes at the starting point. Find the distance, displacement, average speed, and average velocity.", 6, "Distance and speed are scalars; displacement and velocity are vectors. Distance=750 m, displacement=0, time=300 s, average speed=2.5 m/s and average velocity=0 m/s."),
  theory("PHY-T006", PHYSICS_TOPICS[5], "challenging", "A motorbike moving at 8 m/s accelerates uniformly at 2.5 m/s² for 10 s. Calculate its final speed and distance travelled. It then brakes uniformly to rest in 4 s; find the braking acceleration and braking distance.", 7, "First stage: v=u+at=33 m/s; s=ut+½at²=205 m. Braking acceleration=(0−33)/4=−8.25 m/s². Braking distance=average speed×time=(33/2)×4=66 m."),
  theory("PHY-T007", PHYSICS_TOPICS[6], "average", "A velocity–time graph has velocity 0 m/s at 0 s, rises uniformly to 12 m/s at 4 s, remains constant until 9 s, then falls uniformly to 0 m/s at 12 s. Find the acceleration in each changing section and the total displacement.", 7, "First acceleration = (12−0)/4=3 m/s². Final acceleration=(0−12)/(12−9)=−4 m/s². Displacement is area: ½×4×12 + 5×12 + ½×3×12 = 24+60+18=102 m."),
  theory("PHY-T008", PHYSICS_TOPICS[7], "challenging", "A 4 kg crate is pulled across a horizontal floor by a 25 N force. Friction is 9 N. Calculate its acceleration. Explain what happens to the motion if the pull is reduced to 9 N. Briefly explain how viscous drag changes as a sphere falls through a liquid.", 6, "Resultant force=25−9=16 N, acceleration=16/4=4 m/s². If pull equals friction, resultant force is zero, so velocity remains constant (or it stays at rest if initially at rest). Viscous drag increases with speed until terminal velocity, where forces balance."),
  theory("PHY-T009", PHYSICS_TOPICS[8], "challenging", "A rectangular solid measures 8.0 cm × 5.0 cm × 2.5 cm and has mass 720 g. Calculate its volume and density in g/cm³ and kg/m³. A liquid has density 1.2 g/cm³; calculate the solid’s relative density with respect to the liquid.", 6, "Volume=100 cm³. Density=720/100=7.2 g/cm³=7,200 kg/m³. Relative density with respect to the liquid=7.2/1.2=6."),
  theory("PHY-T010", PHYSICS_TOPICS[9], "average", "A 1.5 kg trolley starts at 2 m/s and accelerates uniformly at 1.6 m/s² for 5 s. Find its final speed, displacement, final momentum, and the resultant force.", 6, "Final speed v=2+1.6×5=10 m/s. Displacement s=2×5+½×1.6×25=30 m. Final momentum=1.5×10=15 kg m/s. Resultant force=ma=2.4 N."),
];

const furtherMathematicsQuestions = [
  furtherMathMcq("FM-001", FURTHER_MATH_TOPICS[0], "simple", "Expand (x + 5)(x − 5).", ["x² − 10x + 25", "x² − 25", "x² + 25", "x² − 5"], 1, "Use the difference of two squares: (x + 5)(x − 5) = x² − 25."),
  furtherMathMcq("FM-002", FURTHER_MATH_TOPICS[0], "average", "Simplify (3x + 2)² − (3x − 2)².", ["12x", "24x", "18x² + 8", "36x² − 4"], 1, "Using (a+b)² − (a−b)² = 4ab with a=3x and b=2 gives 24x."),
  furtherMathMcq("FM-003", FURTHER_MATH_TOPICS[0], "challenging", "Factorise completely (4x + 1)² − (2x − 3)².", ["4(x + 2)(3x − 1)", "(2x − 2)(6x + 4)", "(2x + 2)(6x − 4)", "(4x + 1)(2x − 3)"], 0, "Use difference of squares: [(4x+1)−(2x−3)][(4x+1)+(2x−3)] = (2x+4)(6x−2) = 4(x+2)(3x−1)."),
  furtherMathMcq("FM-004", FURTHER_MATH_TOPICS[0], "challenging", "If x + 1/x = 6, find x² + 1/x².", ["34", "36", "38", "40"], 0, "Square the given expression: x² + 2 + 1/x² = 36, so x² + 1/x² = 34."),
  furtherMathMcq("FM-005", FURTHER_MATH_TOPICS[1], "simple", "Evaluate (2⁷ × 2³) ÷ 2⁶.", ["2", "8", "16", "32"], 2, "Use index laws: 2⁷ × 2³ ÷ 2⁶ = 2⁽⁷⁺³⁻⁶⁾ = 2⁴ = 16."),
  furtherMathMcq("FM-006", FURTHER_MATH_TOPICS[1], "average", "Solve log₃(x − 1) = 2.", ["8", "9", "10", "12"], 2, "Convert to exponential form: x − 1 = 3² = 9, so x = 10."),
  furtherMathMcq("FM-007", FURTHER_MATH_TOPICS[1], "average", "Solve 4ˣ = 8.", ["x = 3/2", "x = 2", "x = 4/3", "x = 1/2"], 0, "Write both sides as powers of 2: 2²ˣ = 2³, hence 2x=3 and x=3/2."),
  furtherMathMcq("FM-008", FURTHER_MATH_TOPICS[1], "challenging", "If log₂x = 5 and log₂y = 2, evaluate log₂(x²/y³).", ["2", "3", "4", "7"], 2, "Apply logarithm laws: 2log₂x − 3log₂y = 2(5) − 3(2) = 4."),
  furtherMathMcq("FM-009", FURTHER_MATH_TOPICS[2], "average", "In a class of 48 students, 29 study French, 25 study Spanish and 12 study both. How many study neither language?", ["4", "6", "8", "10"], 1, "The number studying at least one is 29 + 25 − 12 = 42. Neither = 48 − 42 = 6."),
  furtherMathMcq("FM-010", FURTHER_MATH_TOPICS[2], "average", "In a group of 60 students, 35 study Mathematics, 28 study Physics and 12 study both. How many study neither subject?", ["7", "9", "11", "13"], 1, "The union is 35 + 28 − 12 = 51. Therefore 60 − 51 = 9 study neither."),
  furtherMathMcq("FM-011", FURTHER_MATH_TOPICS[2], "challenging", "Of 100 students, 55 study Art, 48 study Biology and 42 study Chemistry. The pairwise intersections are 22, 18 and 16, and 10 study all three. How many study none of these subjects?", ["0", "1", "3", "9"], 1, "By inclusion-exclusion, the union is 55+48+42−22−18−16+10=99. Thus 100−99=1 studies none."),
  furtherMathMcq("FM-012", FURTHER_MATH_TOPICS[2], "challenging", "A universal set has 80 elements. Sets A and B have 45 and 38 elements respectively, and their intersection has 17 elements. Find n(A′ ∩ B).", ["17", "21", "28", "38"], 1, "A′ ∩ B contains elements in B but not A: n(B)−n(A∩B)=38−17=21."),
  furtherMathMcq("FM-013", FURTHER_MATH_TOPICS[3], "average", "An arithmetic sequence has 7th term 23 and 12th term 43. Find its first term.", ["−1", "3", "7", "−5"], 0, "Five steps increase the term by 20, so d=4. The first term is 23−6(4)=−1."),
  furtherMathMcq("FM-014", FURTHER_MATH_TOPICS[3], "average", "A geometric sequence begins 3, 6, 12, … . Find its 8th term.", ["192", "288", "384", "768"], 2, "The common ratio is 2. The 8th term is 3×2⁷ = 384."),
  furtherMathMcq("FM-015", FURTHER_MATH_TOPICS[3], "challenging", "An arithmetic series has first term 5 and common difference 3. How many terms have a sum of 185?", ["8", "9", "10", "11"], 2, "Sₙ=n/2[10+3(n−1)]=n(3n+7)/2. Setting this to 185 gives 3n²+7n−370=0; the positive solution is n=10."),
  furtherMathMcq("FM-016", FURTHER_MATH_TOPICS[3], "challenging", "A sequence begins 2, 7, 16, 29, … . What is its 10th term?", ["171", "181", "191", "201"], 2, "The first differences are 5, 9, 13, … (common difference 4), so the nth term is 2n²−n+1. At n=10 this is 191."),
  furtherMathMcq("FM-017", FURTHER_MATH_TOPICS[4], "average", "Solve x² − 7x + 12 = 0.", ["x=2 or 6", "x=3 or 4", "x=−3 or −4", "x=1 or 12"], 1, "Factorise: (x−3)(x−4)=0, so x=3 or x=4."),
  furtherMathMcq("FM-018", FURTHER_MATH_TOPICS[4], "average", "Solve x² − 4x − 1 = 0.", ["x=2±√5", "x=−2±√5", "x=4±√3", "x=2±√3"], 0, "The quadratic formula gives x=[4±√(16+4)]/2 = 2±√5."),
  furtherMathMcq("FM-019", FURTHER_MATH_TOPICS[4], "challenging", "A rectangle has length (x+4) cm and width (x−1) cm. Its area is 36 cm². Find its length.", ["7 cm", "8 cm", "9 cm", "10 cm"], 2, "x>1 and (x+4)(x−1)=36, so x²+3x−40=0=(x+8)(x−5). The valid x is 5, giving length 9 cm."),
  furtherMathMcq("FM-020", FURTHER_MATH_TOPICS[4], "challenging", "The roots of 2x² − 7x + 3 = 0 are α and β. Find α² + β².", ["25/4", "29/4", "37/4", "49/4"], 2, "α+β=7/2 and αβ=3/2. Thus α²+β²=(α+β)²−2αβ=49/4−3=37/4."),
];

/** Every built-in question. Topics are listed in this order, so a class's questions follow its syllabus. */
export const seedQuestions: Question[] = [
  ...withLevels([
    ...mathematicsQuestions,
    ...moreMathematicsQuestions,
    ...physicsMcqQuestions,
    ...morePhysicsQuestions,
    ...physicsTheoryQuestions,
    ...furtherMathematicsQuestions,
    ...englishQuestions,
    ...chemistryQuestions,
    ...biologyQuestions,
  ]),
  ...mathematicsPapers,
  ...workedMathematics,
  ...englishPapers,
  ...intermediateSciencePapers,
  ...workedIntermediateScience,
  ...physicsPapers,
  ...workedPhysics,
  ...chemistryPapers,
  ...workedChemistry,
  ...biologyPapers,
  ...furtherMathematicsPapers,
  ...workedFurtherMathematics,
  ...agriculturePapers,
  ...workedAgriculture,
  ...digitalPapers,
  ...workedDigital,
  ...socialPapers,
  ...citizenshipPapers,
  ...historyPapers,
  ...governmentPapers,
  ...geographyPapers,
  ...workedGeography,
  ...economicsPapers,
  ...workedEconomics,
  ...businessPapers,
  ...workedBusiness,
  ...commercePapers,
  ...workedCommerce,
  ...accountingPapers,
  ...workedAccounting,
  ...literaturePapers,
  ...healthPapers,
  ...artsPapers,
  ...christianPapers,
  ...islamicPapers,
];
