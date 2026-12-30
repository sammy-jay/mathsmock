import { papers } from "@/lib/bank/paper";
import { SUBJECTS } from "@/lib/subjects";

export const furtherMathematicsPapers = papers(SUBJECTS.furtherMathematics, "FM", {
  SS1: `
# Binary Operations and Functions
01 a | A binary operation * is commutative if | a * b = b * a | a * (b * c) = (a * b) * c | a * e = a | a * b = 0 | The second property is associativity, and the third defines the identity.
02 a | The set of values that a function can take is its | range | domain | inverse | relation | The domain is the set of values put in.
03 c | If f(x) = 2x + 3, then f⁻¹(x) is | (x − 3)/2 | (x + 3)/2 | 2x − 3 | 1/(2x + 3) | Let y = 2x + 3; then x = (y − 3)/2.
T01 a 10 | An operation * is defined on the real numbers by a * b = a + b − 3.¶(a) Show that * is commutative. (2 marks)¶(b) Find the identity element. (4 marks)¶(c) Find the inverse of 5. (4 marks) | (a) b * a = b + a − 3 = a + b − 3 = a * b [2].¶(b) a + e − 3 = a [2]; e = 3 [2].¶(c) 5 + x − 3 = 3 [2]; x = 1 [2].

# Vectors
04 a | The magnitude of the vector 3i + 4j is | 5 | 7 | 25 | 12 | √(3² + 4²) = 5.
05 a | Two vectors are perpendicular when their scalar product is | 0 | 1 | −1 | equal to their magnitudes | The product is ab cos θ, and cos 90° = 0.
T02 a 10 | p = 3i + 4j and q = 5i − 12j.¶(a) Find the length of p and the length of q. (4 marks)¶(b) Find p · q. (3 marks)¶(c) Find the cosine of the angle between p and q. (3 marks) | (a) the length of p = 5 [2]; the length of q = 13 [2].¶(b) 15 − 48 = −33 [3].¶(c) −33/(5 × 13) [2] = −33/65 [1].

# Surds
06 a | Simplify √50 + √18. | 8√2 | √68 | 2√8 | 34√2 | 5√2 + 3√2 = 8√2.
07 c | Rationalise 1/(√3 − 1). | (√3 + 1)/2 | (√3 − 1)/2 | √3 + 1 | (√3 + 1)/4 | Multiply top and bottom by √3 + 1. The bottom becomes 3 − 1 = 2.
`,
  SS2: `
# Polynomials
01 a | The remainder when x³ − 2x + 5 is divided by x − 2 is | 9 | 5 | 1 | 17 | f(2) = 8 − 4 + 5 = 9.
02 a | If x − 1 is a factor of x³ + kx − 3, then k is | 2 | −2 | 3 | 4 | f(1) = 1 + k − 3 = 0.
03 c | The sum of the roots of 3x² − 12x + 5 = 0 is | 4 | −4 | 5/3 | 12 | Sum = −b/a = 12/3.
T01 c 12 | The polynomial f(x) = x³ + ax² + bx − 6 has x − 1 as a factor and leaves a remainder of 12 when divided by x − 2.¶(a) Find a and b. (8 marks)¶(b) Factorise f(x) into a linear and a quadratic factor. (4 marks) | (a) f(1) = 1 + a + b − 6 = 0, so a + b = 5 [3]. f(2) = 8 + 4a + 2b − 6 = 12, so 2a + b = 5 [3]. a = 0 and b = 5 [2].¶(b) f(x) = x³ + 5x − 6 [1] = (x − 1)(x² + x + 6) [3].

# Differentiation
04 a | The derivative of sin x is | cos x | −cos x | −sin x | tan x | The derivative of cos x is −sin x.
05 a | If y = (2x + 1)⁴, then dy/dx is | 8(2x + 1)³ | 4(2x + 1)³ | 2(2x + 1)³ | 8x(2x + 1)³ | By the chain rule, 4(2x + 1)³ × 2.
06 c | The curve y = x³ − 3x has a minimum point at | (1, −2) | (−1, 2) | (0, 0) | (1, 2) | dy/dx = 3x² − 3 = 0 gives x = ±1. d²y/dx² = 6x is positive at x = 1.

# The Circle and Conics
07 a | The centre of the circle (x − 2)² + (y + 3)² = 25 is | (2, −3) | (−2, 3) | (2, 3) | (3, −2) | Its radius is 5.
08 c | The radius of the circle x² + y² − 6x + 8y = 0 is | 5 | 25 | 10 | 7 | (x − 3)² + (y + 4)² = 9 + 16 = 25.
09 a | The curve y² = 4ax is | a parabola | an ellipse | a hyperbola | a circle | Its focus is (a, 0).
T02 a 10 | (a) Find the centre and radius of the circle x² + y² − 4x + 6y − 12 = 0. (6 marks)¶(b) Show that the point (5, 1) lies on the circle. (4 marks) | (a) (x − 2)² + (y + 3)² = 12 + 4 + 9 = 25 [4]; centre (2, −3), radius 5 [2].¶(b) (5 − 2)² + (1 + 3)² = 9 + 16 = 25 [4].

# Permutations and Probability
10 a | In how many ways can 5 people sit in a row? | 120 | 25 | 60 | 24 | 5! = 5 × 4 × 3 × 2 × 1.
11 a | ⁶C₂ is equal to | 15 | 30 | 12 | 36 | 6 × 5 ÷ 2 = 15.
12 c | A committee of 2 men and 2 women is chosen from 4 men and 3 women. The number of ways is | 18 | 9 | 35 | 12 | ⁴C₂ × ³C₂ = 6 × 3 = 18.
`,
  SS3: `
# Integration
01 a | ∫ cos x dx is | sin x + c | −sin x + c | tan x + c | −cos x + c | The derivative of sin x is cos x.
02 a | Evaluate ∫ from 0 to 2 of 3x² dx. | 8 | 6 | 12 | 4 | x³ from 0 to 2 is 8 − 0.
03 c | The area between the curve y = x² and the line y = 0 from x = 0 to x = 3 is | 9 | 27 | 3 | 18 | x³/3 from 0 to 3 is 9.

# Matrices and Transformations
04 a | A square matrix with a determinant of zero is | singular | identity | diagonal | symmetric | It has no inverse.
05 c | The matrix with rows (0, −1) and (1, 0) represents a rotation about the origin of | 90° anticlockwise | 90° clockwise | 180° | 270° anticlockwise | It sends (1, 0) to (0, 1).

# Statics and Dynamics
06 a | A body is in equilibrium when the resultant force and the resultant moment are both | zero | equal to its weight | constant but not zero | at a maximum | It then has no linear or angular acceleration.
07 a | A particle moves so that s = t³ − 6t² + 9t. Its velocity at t = 2 is | −3 | 2 | 0 | 3 | v = 3t² − 12t + 9 = 12 − 24 + 9 = −3.
08 c | A stone is thrown straight up at 30 m s⁻¹. With g = 10 m s⁻², its greatest height is | 45 m | 90 m | 30 m | 15 m | h = u²/2g = 900/20.
T01 a 10 | A particle moves in a straight line so that its velocity after t seconds is v = 3t² − 12t + 9 metres per second. It starts from O.¶(a) At what times is it at rest? (4 marks)¶(b) Find its acceleration when t = 4. (3 marks)¶(c) Find its distance from O when t = 3. (3 marks) | (a) 3(t − 1)(t − 3) = 0 [2]; t = 1 and t = 3 [2].¶(b) a = 6t − 12 [2] = 12 m s⁻² [1].¶(c) s = t³ − 6t² + 9t [2]; at t = 3, s = 0, so it is back at O [1].

# Statistics and Probability Distributions
09 a | In a binomial distribution with n = 10 and p = 0.4, the mean is | 4 | 2.4 | 0.4 | 6 | Mean = np.
10 c | A fair coin is tossed 3 times. The probability of exactly two heads is | 3/8 | 1/2 | 1/8 | 2/3 | ³C₂ × (½)³ = 3/8.
11 a | The rank correlation coefficient always lies between | −1 and 1 | 0 and 1 | −10 and 10 | 0 and 100 | 1 means complete agreement, and −1 means complete disagreement.
T02 a 10 | The probability that a seed germinates is 0.8. Five seeds are planted. Find, to three decimal places, the probability that¶(a) all five germinate (3 marks)¶(b) exactly four germinate (4 marks)¶(c) at least four germinate. (3 marks) | (a) 0.8⁵ = 0.328 [3].¶(b) ⁵C₄ × 0.8⁴ × 0.2 [2] = 0.410 [2].¶(c) 0.32768 + 0.4096 [1] = 0.737 [2].
`,
});
