import { papers } from "@/lib/bank/paper";
import { SUBJECTS } from "@/lib/subjects";

export const healthPapers = papers(SUBJECTS.health, "PHE", {
  JSS1: `
# Physical Fitness and Movement
01 s | The ability to do daily work with energy and without getting tired too quickly is | physical fitness | first aid | recreation | posture | A fit person still has energy left for leisure and emergencies.
02 a | Which of these tests or develops flexibility? | Sit and reach | 100 m sprint | Lifting weights | Throwing a javelin | Flexibility is the ability to bend and stretch the joints fully.
03 a | The ability of the heart and lungs to supply oxygen during long exercise is | cardiovascular endurance | agility | balance | power | Long-distance running improves it.
04 a | Which of these is a health-related component of fitness? | Muscular strength | Speed | Agility | Reaction time | The others are skill-related components.
05 c | Why should warming up come before hard exercise? | It prepares the muscles and joints and reduces injury | It makes the body too tired to play | It cools the body quickly | It stops the heart from beating faster | Warm muscles stretch more easily, and the heart rate rises gradually.
T01 a 7 | (a) What is physical fitness?¶(b) State three benefits of regular exercise.¶(c) State three rules of personal hygiene. | (a) The ability of the body to do daily work without getting tired too quickly, with energy left for leisure [1].¶(b) Any three: strengthens the heart, builds muscles, controls weight, reduces stress, prevents disease, improves sleep [3].¶(c) Any three: bathe daily, brush twice a day, wash hands with soap, wear clean clothes, cut the nails, comb the hair [3].

# Track and Field Events
06 s | Which of these is a track event? | 100 metres race | Long jump | Shot put | High jump | Track events are races. Jumps and throws are field events.
07 a | The start used by sprinters in a 100 m race is the | crouch start | standing start | flying start | rolling start | Starting blocks help sprinters to push off.
08 a | How many runners make up one team in a 4 × 100 m relay? | 4 | 2 | 3 | 8 | Each runner covers 100 m and passes the baton.
09 a | In the relay the baton must be exchanged within the | takeover zone | landing area | penalty area | service box | A team that exchanges outside the zone is disqualified.
10 a | Which jump has the phases hop, step and jump? | Triple jump | Long jump | High jump | Pole vault | The athlete lands on the take-off foot in the hop and on the other foot in the step.
11 c | In the long jump, a jumper's foot goes over the front edge of the take-off board. The jump is | a foul and is not measured | measured from the board | measured with 5 cm added | repeated immediately | It counts as one of the athlete's trials but no distance is recorded.

# Games
12 s | How many players of one team are on the field at the start of a football match? | 11 | 10 | 9 | 7 | One of the eleven is the goalkeeper.
13 a | A football match lasts | 90 minutes in two halves of 45 | 80 minutes in two halves of 40 | 60 minutes in four quarters | 100 minutes without a break | There is a half-time break of up to 15 minutes.
14 a | In volleyball each team has how many players on court? | 6 | 5 | 7 | 11 | Basketball has 5 and handball has 7.
15 a | A free throw that goes into the basket in basketball scores | 1 point | 2 points | 3 points | 4 points | A shot from inside the arc scores 2 and one from outside it scores 3.
16 c | A football defender handles the ball on purpose inside his own penalty area. The referee should give | a penalty kick | an indirect free kick | a corner kick | a goal kick | Handling is a direct free kick offence, which becomes a penalty inside the area.

# Personal and Community Health
17 s | Teeth should be brushed at least | twice a day | once a week | once a month | every two days | Brushing in the morning and before bed removes food and germs.
18 a | Personal hygiene means | keeping one's body and clothes clean | cleaning the market | treating the sick | eating only fruit | It prevents body odour, skin disease and infection.
19 a | Which of these is a health problem caused by an untidy environment? | Malaria | Sickle cell anaemia | Short-sightedness | Asthma from birth | Stagnant water and bushes let mosquitoes breed.
20 a | The best way to dispose of human waste is by using | a toilet | a stream | the bush | an open field | A toilet keeps germs away from water, food and flies.
21 c | Why should hands be washed with soap and not with water alone? | Soap loosens dirt and germs so that they rinse away | Soap makes the hands stronger | Water alone burns the skin | Soap adds vitamins | Water alone leaves behind the grease in which germs stick.

# Food and Nutrition
22 s | Which class of food builds the body? | Protein | Carbohydrate | Water | Vitamins | Beans, fish, eggs and meat are rich in protein.
23 a | Yam, rice and garri supply mainly | carbohydrate | protein | fats | vitamin C | Carbohydrates give energy.
24 a | A child with a swollen stomach, thin arms and pale hair is probably suffering from | kwashiorkor | rickets | scurvy | goitre | Kwashiorkor is caused by a lack of protein.
25 c | Which meal is the most balanced? | Rice, beans, fish, vegetables and an orange | Eba and plain soup | White bread and a soft drink | Yam and palm oil | It has carbohydrate, protein, fat, vitamins, minerals and water.

# Safety and Disease
26 a | The first treatment given to an injured person before a doctor comes is | first aid | surgery | vaccination | massage | First aid saves life and stops an injury from getting worse.
27 a | Which of these is a communicable disease? | Tuberculosis | Diabetes | Hypertension | Sickle cell anaemia | It spreads through the air when an infected person coughs.
`,
  JSS2: `
# Posture
01 s | The way a person holds the body when sitting, standing or walking is | posture | fitness | balance | rhythm | Good posture puts the least strain on muscles and bones.
02 a | A sideways curve of the spine is called | scoliosis | kyphosis | lordosis | flat foot | Kyphosis is a rounded upper back, and lordosis is an inward curve of the lower back.
03 a | Which habit is most likely to cause poor posture? | Bending over a phone for hours | Sleeping on a firm bed | Sitting upright | Regular exercise | The neck and back stay bent and strained.
04 c | To lift a heavy box safely you should | bend the knees and keep the back straight | bend the back and keep the knees straight | lift with one hand and twist | hold it far from the body | The strong leg muscles then do the work, and the spine is protected.

# Recreation and Dance
05 s | An activity done in one's free time for pleasure is | recreation | labour | punishment | training | It refreshes the mind and the body.
06 a | Which of these is an outdoor recreational activity? | Hiking | Chess | Ludo | Scrabble | The others are usually played indoors.
07 a | Swange dance comes from the | Tiv people | Yoruba people | Efik people | Kanuri people | Swange is a social dance of the Tiv of Benue State.
08 a | Which dance is traditional among the Igbo? | Atilogwu | Bata | Ekombi | Koroso | Bata is Yoruba, Ekombi is Efik and Koroso is Hausa.

# Table Tennis and Tennis
09 s | A table tennis game is won by the first player to reach | 11 points, with a lead of 2 | 15 points | 21 points, with a lead of 1 | 7 points | At 10–10, play goes on until one player leads by two points.
10 a | The height of a table tennis net is | 15.25 cm | 20 cm | 10.5 cm | 25.5 cm | The net is suspended 15.25 cm above the playing surface.
11 a | In table tennis, how many services does a player make in turn before the opponent serves? | 2 | 5 | 1 | 3 | At 10–10 the players serve one at a time.
12 a | In tennis, a score of zero is called | love | deuce | fault | ace | The points then go 15, 30, 40 and game.
13 a | In tennis a score of 40–40 is called | deuce | love | advantage | let | A player must then win two points in a row.
14 c | A tennis player's first two serves both land in the net. The result is | a double fault, and the opponent wins the point | a let, and the serve is repeated | an ace | a warning only | A server has two attempts. Missing both loses the point.

# Sports Laws and Officials
15 a | The official who controls a football match on the field is the | referee | umpire | scorer | timekeeper | Tennis, cricket and hockey use umpires.
16 a | In football a red card means that the player | must leave the match | is cautioned | must change position | takes a free kick | A yellow card is a caution.
17 c | In football, an attacker receives a pass directly from a throw-in while standing behind all the defenders. The referee should | allow play to go on | give offside | show a yellow card | give a penalty | There is no offside offence from a throw-in, a goal kick or a corner kick.

# Accidents, Injuries and First Aid
18 s | An event that happens suddenly without planning and may cause harm is | an accident | an exercise | a festival | a habit | Many accidents at home and in school can be prevented.
19 a | An injury to a ligament at a joint is a | sprain | strain | fracture | bruise | A strain is an injury to a muscle or tendon. A fracture is a broken bone.
20 a | A nosebleed is treated by | sitting up, leaning forward and pinching the nose | lying flat with the head back | blowing the nose hard | putting water in the nose | Leaning forward stops blood from running into the throat.
21 a | What should be placed on a fresh sprain to reduce swelling? | Ice pack | Hot water | Balm and hard massage | Sand | Rest, ice, compression and elevation is the usual treatment.
22 c | A classmate falls from a tree and cannot move his leg, which looks bent. You should | keep him still and call for medical help | pull the leg straight | make him stand up | carry him by the arms | Moving a broken bone can damage nerves and blood vessels.
T01 a 7 | (a) What is first aid?¶(b) State three aims of first aid.¶(c) List three items in a first aid box and the use of each. | (a) The first help given to a sick or injured person before proper medical treatment [1].¶(b) To save life, to stop the condition from getting worse and to help recovery. Accept: to relieve pain [3].¶(c) Any three with uses: bandage to hold a dressing, plaster to cover small cuts, antiseptic to clean wounds, scissors to cut bandage, cotton wool to clean, gloves to prevent infection [3].

# Health, Pollution and Disease
23 a | FRESH in the school health programme stands for Focusing Resources on Effective | School Health | Sports Halls | Social Help | Safety Habits | It is an approach started by UNESCO, UNICEF, WHO and the World Bank.
24 a | Which of these is a non-communicable disease? | Hypertension | Cholera | Measles | Tuberculosis | It does not pass from person to person.
25 a | Diabetes is a condition in which the body cannot properly control the level of | sugar in the blood | salt in the sweat | oxygen in the air | iron in the bones | It is linked to lack of insulin or poor response to it.
26 c | Which set of habits best lowers the risk of heart disease? | Exercise, little salt and no smoking | Fried food and little sleep | Smoking and watching television | Salty snacks and soft drinks | They keep blood pressure, weight and fats in the blood at healthy levels.

# Human Trafficking and Health
27 a | Which health problem may victims of human trafficking suffer? | Sexually transmitted infections | Better eyesight | Stronger bones | Longer life | They may also suffer injuries, hunger and mental stress.
`,
  JSS3: `
# Fitness and Conditioning
01 a | Doing a series of exercises at different stations with little rest is called | circuit training | continuous training | weight lifting | relaxation | Each station works a different part of the body.
02 a | The principle of training which says that work must be increased little by little is | progressive overload | reversibility | specificity | warming down | The body gets stronger only when it is asked to do a little more than before.
03 c | An athlete stops training for three months and loses speed and strength. Which principle does this show? | Reversibility | Overload | Specificity | Variety | Gains in fitness are lost when training stops.

# Field Events
04 a | The pole vault is won by the athlete who | clears the greatest height | jumps the longest distance | runs the fastest | throws the farthest | The vaulter uses a flexible pole to go over a bar.
05 a | A javelin throw is valid only if the | tip lands first inside the sector | tail lands first | thrower crosses the line | javelin sticks in the ground every time | The tip must touch the ground before any other part.
06 a | How many trials does each athlete have at a height in the high jump before being out? | 3 | 2 | 5 | 6 | Three failures in a row end the athlete's part in the event.

# Hockey
07 s | How many players are on the field for one side in a hockey match? | 11 | 7 | 9 | 6 | One of the eleven is usually a goalkeeper.
08 a | A hockey match is started with a | push back or pass from the centre | throw-in | jump ball | scrum | The pass may be played in any direction.
09 a | Which of these is a skill in hockey? | Dribbling with the stick | Heading | Smashing over a net | Spiking | Others are pushing, hitting, flicking and stopping.
10 c | In hockey a goal counts only if the ball was | played by an attacker from inside the shooting circle | hit from the centre line | kicked by an attacker | thrown in by hand | A shot from outside the circle that nobody inside touches does not count.

# Combined Events and Contact Sports
11 a | The decathlon is made up of how many events? | 10 | 5 | 7 | 8 | The heptathlon has 7 and the pentathlon has 5.
12 a | The heptathlon for women is held over | 2 days | 1 day | 3 days | 7 days | It has four events on the first day and three on the second.
13 a | Taekwondo began in | Korea | Japan | Brazil | Nigeria | It is known for its fast kicks. Judo and karate come from Japan.
14 a | A boxer who is knocked down is given how many seconds to get up? | 10 | 5 | 8 | 20 | The referee counts to ten. If the boxer is still down, it is a knockout.
15 c | Boxers wear a gum shield mainly to | protect the teeth and jaw | breathe faster | punch harder | score more points | It takes up part of the force of a blow to the face.

# Swimming and Gymnastics
16 s | Which of these is a swimming stroke? | Butterfly | Cartwheel | Headstand | Vault | The four strokes are front crawl, backstroke, breaststroke and butterfly.
17 a | Which stroke is the fastest? | Front crawl | Breaststroke | Backstroke | Butterfly | Swimmers normally use it in freestyle events.
18 a | Which of these is a floor activity in gymnastics? | Forward roll | Parallel bars | Rings | Pommel horse | The others need apparatus.
19 c | Pupils should not run beside a swimming pool mainly because | wet floors are slippery | running warms the water | it is against the law of gravity | it makes swimmers slower | Many pool accidents are falls on wet tiles.

# Sports Heroes and Careers
20 a | Chioma Ajunwa won Nigeria's first Olympic gold medal, in 1996, in the | long jump | 100 metres | high jump | javelin | She won it at the Atlanta Games.
21 a | Which Nigerian won the African Footballer of the Year award in 1996 and 1999? | Nwankwo Kanu | Austin Okocha | Rashidi Yekini | Sunday Oliseh | Yekini was the first Nigerian to win it, in 1993.
22 a | Tobi Amusan holds a world record in the | 100 metres hurdles | 400 metres | triple jump | marathon | She ran 12.12 seconds in 2022.

# Growth, Drugs and Disease
23 s | The stage at which a child's body begins to change into an adult's is | puberty | infancy | old age | childhood | It usually begins between the ages of 8 and 14.
24 a | Which substance in tobacco makes people addicted to it? | Nicotine | Tar | Caffeine | Oxygen | Tar causes cancer and carbon monoxide reduces the oxygen in the blood.
25 a | Taking a medicine for a purpose for which it was not meant is | drug misuse | immunisation | prescription | rehabilitation | Medicines should be taken as the doctor or pharmacist directs.
26 a | HIV cannot be spread by | shaking hands | unprotected sex | sharing needles | unscreened blood | HIV is passed on through certain body fluids, not by ordinary contact.
27 c | A friend keeps asking Tunde to try alcohol. Which reply is assertive? | “No, I don't drink, and I'd like you to stop asking.” | “Maybe later, if nobody sees us.” | “You are stupid, get away from me!” | “I don't know. What do you think I should do?” | An assertive reply is clear, firm and respectful.
T01 a 8 | (a) What is drug abuse?¶(b) Name three drugs that are commonly abused.¶(c) State four effects of drug abuse. | (a) Using a drug wrongly or too much, or using an illegal drug, so that it harms the user [1].¶(b) Any three: alcohol, tobacco, Indian hemp, codeine, tramadol, cocaine, heroin [3].¶(c) Any four: addiction, mental illness, damage to organs, poor school work, crime, accidents, loss of money, death [4].
`,
});
