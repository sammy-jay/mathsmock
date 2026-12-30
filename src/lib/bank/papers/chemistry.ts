import { papers } from "@/lib/bank/paper";
import { SUBJECTS } from "@/lib/subjects";

export const chemistryPapers = papers(SUBJECTS.chemistry, "CHM", {
  SS1: `
# Separation Techniques
01 a | Which method is best for separating crude oil into its parts? | Fractional distillation | Filtration | Evaporation | Decantation | The parts have different boiling points.
02 a | The colours in black ink can be separated by | chromatography | sublimation | sieving | magnetism | The dyes move through the paper at different speeds.
03 a | A mixture of sand and iodine can be separated by | sublimation | crystallisation | use of a magnet | adding water | Iodine changes directly to vapour when heated.
04 c | A pure liquid can be told from a mixture because it | boils at one fixed temperature | has no colour | has a smell | turns litmus red | A mixture boils over a range of temperatures.

# Atomic Structure
05 a | Atoms of the same element with different numbers of neutrons are | isotopes | isomers | allotropes | ions | Carbon-12 and carbon-14 are isotopes.
06 a | The electronic configuration of sodium (atomic number 11) is | 2, 8, 1 | 2, 9 | 2, 7, 2 | 8, 2, 1 | The first shell holds 2 electrons and the second 8.
07 a | How many neutrons are in an atom of ³⁵₁₇Cl? | 18 | 17 | 35 | 52 | 35 − 17 = 18.

# Chemical Bonding
08 a | Which of these compounds is ionic? | Sodium chloride | Water | Methane | Ammonia | Sodium gives an electron to chlorine. The others share electrons.
09 a | A bond in which both shared electrons come from one atom is | coordinate | electrovalent | metallic | a hydrogen bond | NH₄⁺ has such a bond.
10 a | Metals conduct electricity because they have | free electrons | free ions | no electrons | covalent bonds | The outer electrons move through the metal.
11 c | Magnesium chloride has a high melting point because | strong forces hold its oppositely charged ions together | its molecules are heavy | it contains chlorine gas | it is a metal | Much energy is needed to break up the ionic lattice.

# States of Matter and Gas Laws
12 a | Which law states that the volume of a fixed mass of gas is inversely proportional to its pressure at constant temperature? | Boyle's law | Charles's law | Graham's law | Dalton's law | P₁V₁ = P₂V₂.
13 a | According to Graham's law, which of these gases diffuses fastest? | Hydrogen | Oxygen | Carbon(IV) oxide | Chlorine | It has the smallest molar mass.
T01 a 10 | (a) State Boyle's law and Charles's law.¶(b) A gas occupies 300 cm³ at 27 °C and 760 mmHg. Find its volume at 127 °C and 380 mmHg. | (a) Boyle: at constant temperature the volume of a fixed mass of gas is inversely proportional to its pressure [2]. Charles: at constant pressure the volume of a fixed mass of gas is directly proportional to its absolute temperature [2].¶(b) P₁V₁/T₁ = P₂V₂/T₂; T₁ = 300 K, T₂ = 400 K; V₂ = 760 × 300 × 400 ÷ (300 × 380) = 800 cm³ [6].

# Stoichiometry and the Mole
14 a | Which law states that a pure compound always contains the same elements in the same proportion by mass? | Law of definite proportions | Law of multiple proportions | Law of conservation of mass | Gay-Lussac's law | It is also called the law of constant composition.
15 a | When this equation is balanced, what is the value of x?¶N₂ + xH₂ → 2NH₃ | 3 | 2 | 1 | 6 | There are 6 hydrogen atoms on the right, so 3 molecules of H₂ are needed.

# Acids, Bases and Salts
16 a | A solution with a pH of 2 is | strongly acidic | neutral | weakly alkaline | strongly alkaline | Values below 7 are acidic.
`,
  SS2: `
# Periodic Table
01 a | Elements in the same group of the periodic table have the same number of | valence electrons | shells | neutrons | isotopes | That is why their chemical properties are similar.
02 a | Which element has the largest atomic radius? | Potassium | Sodium | Lithium | Magnesium | The radius grows down a group as shells are added, and potassium is the lowest of these in the table.
03 a | The halogens are found in group | 7 | 1 | 2 | 0 | Fluorine, chlorine, bromine and iodine have seven outer electrons.
04 c | Which is a typical property of transition metals? | Coloured compounds | Low density | One fixed oxidation state | Low melting point | They also have variable oxidation states and act as catalysts.

# Acids, Bases and Salts
05 a | What gas is given off when dilute hydrochloric acid reacts with zinc? | Hydrogen | Oxygen | Chlorine | Carbon(IV) oxide | Zn + 2HCl → ZnCl₂ + H₂.
06 a | Which salt turns damp blue litmus paper red? | Ammonium chloride | Sodium chloride | Sodium carbonate | Potassium nitrate | It is the salt of a strong acid and a weak base, so its solution is acidic.
07 a | A salt that absorbs water from the air and dissolves in it is | deliquescent | efflorescent | hygroscopic only | insoluble | Calcium chloride is an example.

# Oxidation and Reduction
08 a | In the reaction Zn + CuSO₄ → ZnSO₄ + Cu, the reducing agent is | Zn | CuSO₄ | ZnSO₄ | Cu | Zinc gives electrons to copper ions, so it is oxidised.
09 a | The oxidation number of sulphur in H₂SO₄ is | +6 | +4 | −2 | +2 | 2(+1) + S + 4(−2) = 0, so S = +6.
10 c | In the reaction Zn + CuSO₄ → ZnSO₄ + Cu, the oxidising agent is | CuSO₄ | Zn | ZnSO₄ | Cu | Cu²⁺ takes electrons from zinc and is itself reduced.

# Electrolysis
11 a | The electrode at which reduction takes place is the | cathode | anode | electrolyte | salt bridge | Positive ions gain electrons there.
12 a | Which of these is a strong electrolyte? | Dilute sulphuric acid | Ethanoic acid | Sugar solution | Ethanol | It is completely ionised in water.
T01 c 10 | (a) State Faraday's first law of electrolysis.¶(b) A current of 2.0 A passes through copper(II) tetraoxosulphate(VI) solution for 965 s. Find the mass of copper deposited. [Cu = 64, F = 96,500 C mol⁻¹] | (a) The mass of a substance set free at an electrode is directly proportional to the quantity of electricity passed [3].¶(b) Q = It = 2.0 × 965 = 1,930 C [2]; moles of electrons = 1,930/96,500 = 0.02 [2]; Cu²⁺ + 2e⁻ → Cu, so moles of Cu = 0.01 [2]; mass = 0.64 g [1].

# Rates of Reaction and Energy
13 a | A substance that speeds up a reaction without being used up is | a catalyst | an inhibitor | a reactant | a product | It lowers the activation energy.
14 a | A reaction that gives out heat is | exothermic | endothermic | reversible | catalytic | Its enthalpy change, ΔH, is negative.
15 c | 2SO₂ + O₂ ⇌ 2SO₃, ΔH is negative. What happens to the yield of SO₃ when the temperature is raised? | It falls | It rises | It stays the same | It falls to zero at once | Raising the temperature favours the reaction that takes in heat, which here is the backward one.

# Water and Solutions
16 a | Temporary hardness of water is caused by | calcium hydrogentrioxocarbonate(IV) | calcium tetraoxosulphate(VI) | sodium chloride | magnesium chloride | Boiling removes it. The sulphates cause permanent hardness.
17 c | At 40 °C the solubility of a salt is 60 g per 100 g of water. How much will dissolve in 250 g of water at that temperature? | 150 g | 60 g | 240 g | 125 g | 60 × 250/100 = 150 g.
`,
  SS3: `
# Organic Chemistry
01 a | Successive members of a homologous series differ by | CH₂ | CH₃ | CH₄ | C₂H₂ | For example, methane is CH₄ and ethane is C₂H₆.
02 a | Which test tells an alkene from an alkane? | Bromine water loses its colour with the alkene | Litmus turns red with the alkane | Lime water turns milky with the alkene | The alkane dissolves in water | Bromine adds across the double bond.
03 a | Compounds with the same molecular formula but different structures are | isomers | isotopes | polymers | allotropes | Butane and 2-methylpropane are isomers.
04 a | The reaction between an alkanol and an alkanoic acid gives | an ester and water | an alkane and oxygen | a salt and hydrogen | an alkene only | It is called esterification. Many esters smell of fruit.
05 a | The process of making soap by boiling fat with an alkali is | saponification | fermentation | cracking | polymerisation | Glycerol is formed as well.
06 a | Ethanol is made from sugar by | fermentation | hydrogenation | vulcanisation | cracking | Yeast enzymes change glucose to ethanol and carbon(IV) oxide.
07 c | Many molecules of ethene join to form polyethene. This is | addition polymerisation | condensation polymerisation | substitution | hydrolysis | The double bonds open, and no small molecule is lost.
08 c | What is the name of CH₃CH₂CH₂COOH? | Butanoic acid | Propanoic acid | Butanol | Ethyl ethanoate | There are four carbon atoms, including the one in the −COOH group.
T01 c 10 | (a) Define isomerism.¶(b) Draw and name the two isomers of C₄H₁₀.¶(c) Describe how ethene may be prepared in the laboratory from ethanol, and state one test for it. | (a) The existence of compounds with the same molecular formula but different structural formulae [2].¶(b) Butane, CH₃CH₂CH₂CH₃, and 2-methylpropane, CH₃CH(CH₃)CH₃, drawn correctly [4].¶(c) Heat ethanol with excess concentrated tetraoxosulphate(VI) acid at about 170 °C; wash the gas in sodium hydroxide solution; collect over water [3]. It turns bromine water colourless [1].

# Metals and their Compounds
09 a | The main ore of iron is | haematite | bauxite | galena | cassiterite | Bauxite is an ore of aluminium, galena of lead and cassiterite of tin.
10 a | Aluminium is extracted from its ore by | electrolysis | heating with coke | roasting in air | distillation | It is too reactive to be reduced by carbon.
11 a | Steel is an alloy of iron and | carbon | copper | tin | zinc | Brass is copper and zinc, and bronze is copper and tin.
12 c | Iron roofing sheets are coated with zinc because zinc | corrodes in place of the iron | is heavier than iron | does not react with air | makes the iron magnetic | Zinc is more reactive, so it protects the iron even if scratched.

# Non-metals and their Compounds
13 a | Which gas is prepared by heating a mixture of ammonium chloride and calcium hydroxide? | Ammonia | Chlorine | Oxygen | Hydrogen chloride | It turns damp red litmus paper blue.
14 a | The gas that turns lime water milky is | carbon(IV) oxide | carbon(II) oxide | nitrogen | hydrogen | Insoluble calcium trioxocarbonate(IV) is formed.
15 a | Diamond and graphite are | allotropes of carbon | isotopes of carbon | compounds of carbon | alloys | They have the same atoms arranged differently.
16 c | Carbon(II) oxide is poisonous because it | joins with haemoglobin and stops it carrying oxygen | burns the lungs | dissolves the bones | turns blood into acid | The compound formed, carboxyhaemoglobin, is very stable.

# Nuclear and Industrial Chemistry
17 a | Which radiation has the greatest penetrating power? | Gamma rays | Alpha particles | Beta particles | Cathode rays | Alpha is stopped by paper and beta by thin aluminium.
18 a | The industrial process for making ammonia is the | Haber process | Contact process | Solvay process | Ostwald process | The Contact process makes tetraoxosulphate(VI) acid.
`,
});
