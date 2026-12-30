import { papers } from "@/lib/bank/paper";
import { SUBJECTS } from "@/lib/subjects";

export const physicsPapers = papers(SUBJECTS.physics, "PHY", {
  SS1: `
# Measurement of Physical Quantities
01 a | Which instrument is best for measuring the diameter of a thin wire? | Micrometer screw gauge | Metre rule | Vernier callipers | Tape | It reads to 0.01 mm.
02 a | The SI unit of electric current is the | ampere | volt | ohm | coulomb | It is one of the seven fundamental units.

# Scalars and Vectors
03 a | Which of these is a vector quantity? | Velocity | Speed | Mass | Temperature | It has both size and direction.

# Newton's Laws and Momentum
04 s | Newton's first law of motion is also called the law of | inertia | gravitation | momentum | action | A body stays at rest or in uniform motion unless a force acts on it.
05 a | A passenger jerks forward when a bus stops suddenly because of | inertia | friction | gravity | pressure | The body tends to keep moving at the same speed.
06 a | The product of force and the time for which it acts is | impulse | power | work | pressure | It equals the change in momentum.
07 c | A gun moves back when it is fired. This is explained by | conservation of momentum | Hooke's law | Archimedes' principle | Pascal's principle | The total momentum of gun and bullet stays zero.
T01 a 10 | (a) State Newton's three laws of motion.¶(b) A force of 12 N acts on a body of mass 3 kg at rest for 5 s. Find (i) the acceleration (ii) the final velocity (iii) the distance covered. | (a) One mark for stating each law and one for clear wording of the second and third [5].¶(b) (i) a = 12/3 = 4 m s⁻² [1]; (ii) v = 0 + 4 × 5 = 20 m s⁻¹ [2]; (iii) s = ½ × 4 × 25 = 50 m [2].

# Work, Energy and Power
08 a | A stone at the top of a cliff has mainly | potential energy | kinetic energy | sound energy | electrical energy | It depends on height: mgh.
09 c | A pendulum bob has its greatest kinetic energy at | the lowest point of its swing | the highest point | half-way up | no point | All of its potential energy above that level has been changed to motion.

# Pressure and Fluids
10 a | A body floats in a liquid when its weight is | equal to the upthrust | greater than the upthrust | zero | equal to its volume | This is the law of flotation.
11 a | The working of a hydraulic press is based on | Pascal's principle | Boyle's law | Hooke's law | Ohm's law | Pressure applied to an enclosed fluid is passed on equally in all directions.
12 a | Pressure in a liquid increases with | depth | the area of the container | the shape of the container | the colour of the liquid | P = hρg.
13 c | A dam is built thicker at the bottom because | water pressure is greatest there | the soil is softer there | it saves cement | the water is colder there | Pressure increases with depth.

# Elasticity and Simple Harmonic Motion
14 a | Hooke's law holds as long as the material is not stretched beyond its | elastic limit | breaking point | yield of energy | natural length | Within the limit, extension is proportional to force.
15 a | The period of a simple pendulum depends on its | length | mass | colour | material of the bob | T = 2π√(l/g).
`,
  SS2: `
# Heat Energy
01 a | Which thermometer is best for measuring a rapidly changing temperature? | Thermocouple | Mercury thermometer | Alcohol thermometer | Constant-volume gas thermometer | Its small junction responds very quickly.
02 a | The heat needed to change 1 kg of ice at 0 °C to water at 0 °C is its specific latent heat of | fusion | vaporisation | condensation | expansion | The temperature stays constant while it melts.
03 c | Gaps are left between lengths of railway line because | rails expand on hot days | trains need to stop there | rails are too heavy | rain must pass through | Without gaps the rails would bend.
04 c | Why does a clay pot keep water cool? | Water evaporating from its surface takes heat away | Clay is a good conductor | Clay is cold by nature | Air cannot reach the water | The pot is porous, so some water seeps out and evaporates.

# Waves
05 a | Which of these is a longitudinal wave? | Sound | Light | Radio wave | Water ripple | The particles move along the direction in which the wave travels.
06 a | The distance between two successive crests of a wave is its | wavelength | amplitude | frequency | period | Amplitude is the greatest displacement from rest.
07 a | The pitch of a note depends on its | frequency | amplitude | speed | quality | Loudness depends on amplitude.

# Light and Optics
08 s | When light strikes a plane mirror, the angle of incidence is | equal to the angle of reflection | greater than the angle of reflection | always 90° | twice the angle of reflection | This is one of the laws of reflection.
09 a | The image in a plane mirror is | virtual and laterally inverted | real and upside down | smaller than the object | in front of the mirror | It is as far behind the mirror as the object is in front.
10 a | Drivers use a convex mirror to see behind because it | gives a wide field of view | makes cars look nearer | gives a real image | makes images larger | The image is upright and smaller.
11 a | Total internal reflection can happen only when light travels | from a denser to a less dense medium | from air to glass | through a vacuum | along the normal | The angle of incidence must also be greater than the critical angle.
12 c | A pool of water looks shallower than it is because light | bends away from the normal as it leaves the water | travels faster in water | is reflected by the bottom | is absorbed by the water | The rays seem to come from a point higher up.

# Current Electricity
13 a | An ammeter is connected in a circuit in | series | parallel | either way | reverse | It must carry the whole current. A voltmeter is connected in parallel.
14 a | Household lights are connected in parallel so that | each can be switched on and off separately | they share the voltage | the current is the same in all | less wire is used | Each lamp also gets the full mains voltage.
T01 c 10 | (a) State Ohm's law.¶(b) Resistors of 3 Ω and 6 Ω are connected in parallel, and the pair is joined in series with a 4 Ω resistor to a 12 V battery of negligible internal resistance. Find (i) the total resistance (ii) the current from the battery (iii) the current in the 6 Ω resistor. | (a) The current through a metallic conductor is directly proportional to the potential difference across it at constant temperature [2].¶(b) (i) 3 × 6/(3 + 6) = 2 Ω, total 6 Ω [3]; (ii) I = 12/6 = 2 A [2]; (iii) p.d. across the pair = 2 × 2 = 4 V, so I = 4/6 = 0.67 A [3].
`,
  SS3: `
# Fields
01 s | The region around a mass in which another mass feels a force is a | gravitational field | magnetic field | electric field | vacuum | Its strength near the earth is about 10 N kg⁻¹.
02 a | Newton's law of gravitation says that the force between two masses is inversely proportional to | the square of the distance between them | the distance between them | the product of the masses | the sum of the masses | F = Gm₁m₂/r².
03 a | The unit of capacitance is the | farad | coulomb | henry | tesla | C = Q/V.
04 a | Lines of force of a magnet run outside it from | north to south | south to north | east to west | the centre outwards | They never cross each other.
05 c | Two charges are moved until the distance between them is doubled. The force between them becomes | one quarter of what it was | half of what it was | twice as large | four times as large | By Coulomb's law the force depends on 1/r².

# Electromagnetism
06 a | The rule used to find the direction of the force on a current-carrying conductor in a magnetic field is Fleming's | left-hand rule | right-hand rule | grip rule | screw rule | The right-hand rule is for induced current in a generator.
07 a | A transformer works only with | alternating current | direct current from a battery | static charges | very low currents | A changing magnetic field is needed to induce a voltage.
08 a | Electrical energy is sent over long distances at high voltage in order to | reduce loss of energy as heat | increase the current | make it safer | use thicker cables | A smaller current gives a smaller I²R loss.
09 c | The core of a transformer is made of thin insulated sheets in order to reduce | eddy currents | the number of turns | the output voltage | the weight of copper | Eddy currents would heat the core and waste energy.

# Alternating Current
10 a | In Nigeria the frequency of the mains supply is | 50 Hz | 60 Hz | 100 Hz | 220 Hz | The voltage is about 230 V.
11 a | The value of an alternating current that gives the same heating as a direct current is its | root mean square value | peak value | average value | instantaneous value | I(rms) = I₀/√2.

# Atomic and Nuclear Physics
12 a | The giving out of electrons by a metal when light shines on it is | the photoelectric effect | thermionic emission | radioactivity | nuclear fission | Light below the threshold frequency has no effect.
13 a | The splitting of a heavy nucleus into two lighter ones is | nuclear fission | nuclear fusion | beta decay | ionisation | Fusion joins light nuclei, as in the sun.
14 a | When a nucleus gives out an alpha particle, its mass number | falls by 4 | falls by 2 | rises by 1 | stays the same | An alpha particle has 2 protons and 2 neutrons.
15 c | A nucleus ²³⁸₉₂U gives out an alpha particle. The new nucleus is | ²³⁴₉₀Th | ²³⁴₉₂U | ²³⁸₉₃Np | ²³⁶₉₀Th | 238 − 4 = 234 and 92 − 2 = 90.
16 a | X-rays are produced when | fast electrons strike a metal target | protons strike water | light strikes a mirror | a magnet is moved in a coil | Most of the energy becomes heat and a little becomes X-rays.
T01 c 10 | (a) What is radioactivity?¶(b) State three differences between alpha particles and gamma rays.¶(c) A radioactive substance has a half-life of 8 days. What fraction of it remains after 32 days? | (a) The spontaneous breaking up of an unstable nucleus with the giving out of radiation [2].¶(b) Alpha has mass and gamma has none; alpha is positive and gamma has no charge; alpha is stopped by paper and gamma needs thick lead; alpha ionises strongly and gamma weakly [any three, 4].¶(c) 32/8 = 4 half-lives, so (1/2)⁴ = 1/16 [4].

# Electronics
17 a | A material such as silicon, which conducts better when heated, is a | semiconductor | superconductor | insulator | metal | Its resistance falls as its temperature rises.
18 a | A diode is used mainly to | change alternating current to direct current | raise a voltage | store charge | measure current | It lets current pass in one direction only. This is rectification.
`,
});
