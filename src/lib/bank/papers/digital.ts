import { papers } from "@/lib/bank/paper";
import { SUBJECTS } from "@/lib/subjects";

export const digitalPapers = papers(SUBJECTS.digital, "DIG", {
  JSS1: `
# Introduction to Digital Technology
01 s | Digital technology means | electronic tools and systems that store and process data | only the use of television | the repair of cars | writing with pen and paper | Phones, computers and the software on them are digital technology.
02 a | One of the earliest tools used for counting was the | abacus | laptop | printer | smartphone | The abacus uses beads on rods or in grooves.
03 a | Who is called the father of the computer? | Charles Babbage | Bill Gates | Blaise Pascal | Tim Berners-Lee | Babbage designed the Analytical Engine in the 1830s. Berners-Lee invented the World Wide Web.
04 a | John Napier made a tool for multiplying numbers that is known as | Napier's bones | the slide rule | Pascaline | the punched card | The numbered rods were often made of bone or ivory.
05 a | A person who writes instructions for computers is a | programmer | receptionist | cashier | typist | Programmers write code in languages such as Python and JavaScript.

# Computer Hardware
06 s | The parts of a computer that you can see and touch are its | hardware | software | data | programs | Software is the set of instructions that the hardware follows.
07 s | Which of these is an input device? | Keyboard | Monitor | Printer | Speaker | A keyboard sends data into the computer. The others bring information out.
08 a | Which of these is an output device? | Printer | Mouse | Scanner | Microphone | A printer gives out information on paper.
09 a | Which part is often called the brain of the computer? | Central processing unit | Hard disk | Monitor | Power cable | The CPU carries out instructions and controls the other parts.
10 a | What happens to the contents of RAM when a computer is switched off? | They are lost | They are printed | They are copied to the internet | They become permanent | RAM is volatile memory, so work should be saved to a disk.
11 a | Which of these is secondary storage? | Flash drive | RAM | CPU | Mouse | Secondary storage keeps data without power.
12 c | Arrange these in order of size, smallest first: megabyte, byte, gigabyte, kilobyte | Byte, kilobyte, megabyte, gigabyte | Kilobyte, byte, megabyte, gigabyte | Byte, megabyte, kilobyte, gigabyte | Gigabyte, megabyte, kilobyte, byte | Each unit is about a thousand times the one before it.
T01 a 6 | (a) What is an input device? Give two examples.¶(b) What is an output device? Give one example.¶(c) State one difference between RAM and a hard disk. | (a) A device used to put data into a computer [1]. Any two: keyboard, mouse, scanner, microphone, webcam [2].¶(b) A device that brings information out of a computer, such as a monitor, printer or speaker [1 for the meaning, 1 for the example].¶(c) RAM loses its contents without power, while a hard disk keeps them. Accept: RAM is faster, or smaller [1].

# Software and Applications
13 a | Microsoft Windows is an example of | an operating system | a word processor | a printer | a web address | An operating system manages the hardware and runs other programs.
14 a | Which software is best for typing a letter? | Microsoft Word | Microsoft PowerPoint | Paint 3D | A calculator app | Word is a word processor. PowerPoint makes presentations.
15 a | One page of a PowerPoint presentation is called a | slide | sheet | cell | folder | A spreadsheet has sheets and cells.
16 a | Starting up a computer is known as | booting | formatting | saving | browsing | A cold boot starts it from off, and a warm boot restarts it.
17 a | Which keys save a document in most programs on a Windows computer? | Ctrl + S | Ctrl + P | Ctrl + C | Ctrl + V | Ctrl + P prints, Ctrl + C copies and Ctrl + V pastes.
18 c | A pupil closes a computer by switching it off at the wall while files are open. The most likely result is | loss of unsaved work | a faster computer | a larger screen | more storage | Shutting down properly closes programs and saves data first.

# Data Processing
19 s | Raw facts and figures that have not been processed are called | data | information | software | output | Data becomes information once it has been processed.
20 a | Which list shows the stages of data processing in order? | Input, processing, output | Output, input, processing | Processing, output, input | Storage, output, input | Data goes in, is worked on and comes out as information.
21 c | A teacher types in test scores and the computer shows each pupil's average. The averages are | information | raw data | hardware | input | They are the result of processing the scores.

# The Internet and Staying Safe
22 s | The worldwide network that links millions of computers is the | internet | intercom | keyboard | spreadsheet | The World Wide Web is one of the services that run on it.
23 a | Google Chrome and Mozilla Firefox are examples of | web browsers | search results | email addresses | viruses | A browser is the program used to open web pages.
24 a | Which of these is the strongest password? | T7#mango!Rv2 | 12345678 | password | Your own name | A strong password is long and mixes letters, numbers and symbols that nobody can guess.
25 a | Unwanted messages sent to many people at once are called | spam | attachments | downloads | cookies | Spam often carries adverts or tricks to steal information.
26 c | You receive an email that says you have won ₦5,000,000 and asks for your parent's bank PIN. You should | not reply, and show it to a trusted adult | send the PIN quickly | forward it to your friends | click every link in it | It is a scam. A bank or a real competition never asks for a PIN.
`,
  JSS2: `
# Computer Networks
01 s | Two or more computers connected so that they can share data form a | network | database | folder | processor | Networks also let people share printers and internet access.
02 a | A network that covers one building or school is a | LAN | WAN | MAN | GPS | LAN means local area network.
03 a | The largest wide area network in the world is | the internet | a school network | a home Wi-Fi | a Bluetooth link | A WAN covers countries and continents.
04 a | In which topology is every computer connected to one central device? | Star | Bus | Ring | Line | A switch or hub sits at the centre of a star network.
05 a | Which device sends data between different networks, such as a home and the internet? | Router | Printer | Scanner | Monitor | A switch joins devices within one network. A router joins networks.
06 c | One advantage of a star network over a bus network is that | if one cable fails, only that computer is cut off | it needs no central device | it uses the least cable | it cannot carry pictures | In a bus network, a break in the main cable can stop the whole network.
T01 a 7 | (a) What is a computer network?¶(b) State three advantages of a computer network.¶(c) Name the three common network topologies. | (a) Two or more computers linked together to share data and resources [1].¶(b) Any three: sharing files, sharing printers and other devices, sharing the internet, easy communication, central storage and backup [3].¶(c) Bus, star and ring [3].

# Internet and Cloud Services
07 s | Which of these is a correct email address? | ada@example.com | www.ada.com | ada.example | @ada com | An email address has a user name, the @ sign and a domain name.
08 a | To send a copy of an email to someone without the other receivers knowing, use | Bcc | Cc | Subject | Reply | Bcc means blind carbon copy.
09 a | Google Drive and Dropbox are examples of | cloud storage | input devices | antivirus programs | operating systems | Files are kept on servers and opened through the internet.
10 c | A pupil's laptop is stolen but her project is safe, because she saved it in the cloud. This shows that cloud storage | keeps files away from the device that made them | makes a laptop impossible to steal | works without any computers | needs no password | She can sign in on another device and open the same files.

# Cybersecurity and Data Protection
11 s | A program written to damage a computer or steal data is called | malware | freeware | hardware | a driver | Viruses, worms and trojans are kinds of malware.
12 a | Tricking people into giving out passwords through false messages is called | phishing | programming | streaming | formatting | The messages often look as if they come from a bank or a well-known company.
13 a | Which software finds and removes viruses? | Antivirus | Browser | Spreadsheet | Word processor | It should be updated often, because new viruses appear all the time.
14 a | Asking for a password and then a code sent to your phone is called | two-factor authentication | encryption | a backup | a firewall | A thief who knows the password still cannot sign in without the code.
15 c | The Nigeria Data Protection Act of 2023 is meant mainly to | protect people's personal information | control the price of computers | teach programming in schools | provide free internet | It sets rules for how organisations collect, use and keep personal data.

# Programming
16 s | A step-by-step set of instructions for solving a problem is an | algorithm | error | icon | output | A recipe is an everyday example.
17 a | Which flowchart symbol shows a decision? | Diamond | Rectangle | Oval | Circle | The oval shows start and stop, and the rectangle shows a process.
18 a | Scratch is a | block-based programming language | web browser | search engine | computer game console | Programs are made by joining coloured blocks.
19 a | In programming, a named place that holds a value which can change is a | variable | loop | flowchart | bug | A game may use a variable called score.
20 a | Which structure repeats a set of instructions? | Loop | Variable | Comment | Algorithm | For loops repeat a known number of times. While loops repeat as long as a condition is true.
21 a | Finding and correcting errors in a program is called | debugging | compiling | booting | saving | An error in a program is called a bug.
22 c | What does this program show?¶set x to 3¶repeat 4 times: change x by 2¶say x | 11 | 8 | 14 | 24 | x starts at 3 and 2 is added four times: 3 + 8 = 11.
23 c | A program says: IF score is 50 or more THEN say “Pass” ELSE say “Try again”. What does it say for a score of 50? | Pass | Try again | Both | Nothing | 50 or more includes 50, so the first instruction runs.

# Robotics and Artificial Intelligence
24 s | A machine that can be programmed to carry out tasks by itself is a | robot | calculator | projector | cable | Robots are used in factories, hospitals and homes.
25 a | Which part of a robot collects information about its surroundings? | Sensor | Actuator | Battery | Wheel | A sensor detects things such as light, distance or touch.
26 a | Which part of a robot produces movement? | Actuator | Sensor | Controller | Screen | Motors are actuators.
27 a | The ability of a computer to do things that normally need human thinking is | artificial intelligence | word processing | data entry | cloud storage | Examples are voice assistants, face unlock and translation.
28 c | Which statement about AI and robotics is correct? | A robot may work without AI, and AI may work without a robot | Every robot uses AI | AI can only be used in robots | They are exactly the same | A chatbot is AI with no body. A simple factory arm repeats movements without AI.
`,
  JSS3: `
# Word Processing and Presentations
01 a | Sending the same letter to many people, with each person's name filled in by the computer, uses | mail merge | spell check | word wrap | print preview | Mail merge joins a letter with a list of names and addresses.
02 a | Page orientation that is wider than it is tall is called | landscape | portrait | justified | gutter | Portrait is taller than it is wide.
03 a | The effect shown as one slide changes to the next is a | transition | template | theme | header | An animation moves an object within one slide.
04 c | Which slide will an audience find easiest to follow? | One with a clear title, few words and a picture | One filled with small text | One with six fonts and flashing colours | One with yellow text on a white background | Slides should support the speaker, with large text and good contrast.

# Digital Media and Design
05 s | Pictures, sound and video that are stored in digital form are | digital media | analogue tools | hardware | input devices | They can be copied, edited and shared by computers.
06 a | Canva is mainly used for | designing posters and flyers | writing computer viruses | browsing the web | managing databases | Canva is an online graphic design tool.
07 a | Cutting away the unwanted edges of a photograph is called | cropping | merging | zipping | rendering | Cropping changes the frame of the picture.
08 a | A small picture that represents a company or product is a | logo | font | caption | slogan | A slogan is a short phrase. A logo is a symbol.
09 c | A picture looks sharp on a phone but blurred when printed on a large poster. The most likely reason is that | its resolution is too low | it has too many colours | the printer has no paper | the file is too large | A large print needs many more pixels than a small screen.

# Copyright and Digital Ethics
10 s | The legal right of the person who made a work to control its use is | copyright | password | citizenship | bandwidth | Songs, books, pictures and software are protected by copyright.
11 a | Presenting another person's work as your own is called | plagiarism | citation | quotation | licensing | Naming the source and using quotation marks avoids plagiarism.
12 a | Copying and selling software without permission is | piracy | debugging | encoding | networking | It is an offence under Nigeria's Copyright Act.
13 c | You want to use a photograph from a website in your school magazine. What should you do? | Check its licence, ask if necessary and credit the photographer | Remove the watermark and use it | Say that you took it | Change its colour and use it freely | A work found online still belongs to somebody.

# Spreadsheets and Data
14 s | The box where a row and a column meet in a spreadsheet is a | cell | slide | field | page | Each cell has an address, such as B4.
15 a | Every formula in Excel begins with | = | + | # | @ | Without the equals sign Excel treats what you type as text.
16 a | Which formula adds the numbers in cells A1 to A5? | =SUM(A1:A5) | =ADD(A1,A5) | =A1:A5 | =TOTAL(A1-A5) | The colon means “from A1 to A5”.
17 a | Which chart best shows how a total is divided into parts? | Pie chart | Line graph | Scatter graph | Flow chart | Each slice shows a share of the whole.
18 c | Cells B1, B2 and B3 hold 10, 20 and 60. What does =AVERAGE(B1:B3) show? | 30 | 90 | 45 | 60 | The total is 90 and there are 3 numbers, so 90 ÷ 3 = 30.
T01 a 7 | (a) What is a spreadsheet?¶(b) State three uses of a spreadsheet in a school.¶(c) Write formulas to find the total, the average and the highest of the scores in cells C2 to C40. | (a) A program that arranges data in rows and columns and does calculations on it [1].¶(b) Any three: recording scores, working out averages and positions, keeping attendance, school fees records, budgets, drawing charts [3].¶(c) =SUM(C2:C40), =AVERAGE(C2:C40), =MAX(C2:C40) [3].

# Web and Programming
19 s | HTML is used to | create web pages | draw flowcharts by hand | cool a computer | store electricity | HTML means HyperText Markup Language.
20 a | Which HTML tag makes a paragraph? | <p> | <img> | <a> | <br> | <a> makes a link and <img> shows a picture.
21 a | What does this line of Python show?¶print(2 + 3 * 4) | 14 | 20 | 24 | 9 | Multiplication is done before addition: 3 × 4 = 12, then 12 + 2 = 14.
22 a | In Python, which word starts a decision? | if | for | print | def | The word for starts a loop, and def starts a function.
23 c | What does this Python program show?¶total = 0¶for n in range(1, 5):¶    total = total + n¶print(total) | 10 | 15 | 5 | 4 | range(1, 5) gives 1, 2, 3 and 4, which add up to 10.

# Working and Earning Online
24 a | Buying and selling goods through the internet is | e-commerce | e-learning | e-voting | e-waste | Online shops and food delivery apps are examples.
25 a | A person who works for different clients and is paid for each job is a | freelancer | civil servant | trustee | shareholder | Many designers and programmers work as freelancers online.
26 a | A collection of a person's best digital work, shown to clients, is a | digital portfolio | search engine | spreadsheet | firewall | It proves what the person can do.
27 a | Which of these is a tool for video meetings? | Zoom | Excel | Paint | Notepad | Google Meet and Microsoft Teams do the same job.
28 c | A pupil sells phone cases on Instagram. Which action will build the most trust with buyers? | Show true pictures and prices, and reply to questions | Use pictures of better cases | Ask for full payment and block the buyer | Hide the delivery cost until the end | Honest information brings buyers back and earns good reviews.
`,
  SS1: `
# Evolution of Digital Technologies
01 s | First-generation computers used | vacuum tubes | transistors | microprocessors | integrated circuits | They were large, hot and used much power.
02 a | The transistor replaced the vacuum tube in which generation of computers? | Second | First | Third | Fourth | Integrated circuits came in the third and microprocessors in the fourth.
03 a | The machine made by Blaise Pascal in 1642 could | add and subtract | browse the web | print pictures | store files | It was a mechanical calculator called the Pascaline.
04 a | Who wrote the first algorithm meant for a machine? | Ada Lovelace | Alan Turing | Grace Hopper | Steve Jobs | She wrote notes on Babbage's Analytical Engine in 1843.

# Number Systems and Data
05 s | The binary number system uses the digits | 0 and 1 | 0 to 7 | 0 to 9 | 1 and 2 | Computers use it because circuits are either off or on.
06 a | What is 1011₂ in base ten? | 11 | 13 | 9 | 22 | 8 + 0 + 2 + 1 = 11.
07 a | What is 25₁₀ in binary? | 11001 | 10101 | 11010 | 10011 | 25 = 16 + 8 + 1.
08 a | Which hexadecimal digit stands for 14? | E | D | F | C | A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.
09 a | How many bits are in one byte? | 8 | 4 | 16 | 2 | A group of 4 bits is a nibble.
10 c | How many different values can be stored in 8 bits? | 256 | 255 | 128 | 16 | 2⁸ = 256, from 0 to 255.
11 c | A photograph is 4 MB. About how many such photographs fit on a 2 GB memory card? | 500 | 50 | 5,000 | 800 | 2 GB is about 2,000 MB, and 2,000 ÷ 4 = 500.
T01 a 8 | (a) Convert 45₁₀ to binary, showing your working.¶(b) Convert 110110₂ to base ten.¶(c) State three differences between RAM and ROM. | (a) 45 = 32 + 8 + 4 + 1, or repeated division by 2, giving 101101₂ [2].¶(b) 32 + 16 + 4 + 2 = 54 [2].¶(c) RAM is volatile and ROM is not; RAM can be read and written, ROM is normally only read; RAM holds programs in use, ROM holds start-up instructions; RAM is larger [any three, 4 with clear contrast].

# Hardware and Software
12 a | Which part of the CPU carries out calculations and comparisons? | Arithmetic and logic unit | Control unit | Hard disk | Register of names | The control unit directs the other parts.
13 a | Memory that keeps the instructions needed to start a computer is | ROM | RAM | cache | virtual memory | It is not lost when the power goes off.
14 a | Which of these is utility software? | Antivirus | Spreadsheet | Web browser | Word processor | Utilities look after the computer. The others are application software.
15 a | Which of these is not a function of an operating system? | Designing a wedding card | Managing memory | Managing files | Controlling devices | Design is the work of an application program.
16 c | A computer has become slow after many programs were opened at once. The cheapest first step is to | close the programs not in use | buy a new computer | replace the monitor | delete the operating system | Open programs share the RAM.

# Networks and the Internet
17 s | A network covering a whole city is a | MAN | LAN | PAN | WAN | MAN means metropolitan area network.
18 a | What does URL mean? | Uniform Resource Locator | Universal Radio Link | United Resource List | User Record Login | It is the address of a page on the web.
19 a | Which protocol is used for secure web pages? | HTTPS | FTP | SMTP | HTTP | The S means that data is encrypted.
20 c | A website address begins with “http://” and asks for card details. You should | leave the site | enter the details quickly | turn off the antivirus | share the link | Without HTTPS the details can be read by others.
T02 a 10 | (a) Distinguish between a LAN and a WAN. (4 marks)¶(b) State three devices used in a network and what each does. (6 marks) | (a) A LAN covers a small area such as a school and is usually owned by one body [2]; a WAN covers a wide area such as a country and joins smaller networks [2].¶(b) For example, router: sends data between networks; switch: connects devices in a LAN; access point: lets devices join without wires. One mark for the device and one for its work [6].

# Cybersecurity and Ethics
21 a | Software that locks a victim's files and demands money is | ransomware | adware | spyware | shareware | Regular backups are the best protection.
22 a | A program or device that controls traffic entering and leaving a network is a | firewall | modem | hub | browser | It blocks connections that are not allowed.
23 a | The records of what a person has done online are called a digital | footprint | divide | native | wallet | Posts and searches may stay for years.
24 c | Which backup plan is safest? | Copies on an external drive and in the cloud | One copy on the same laptop | Printing the file names | Renaming the files | If the laptop is lost or burnt, the other copies remain.
T03 a 10 | (a) What is phishing? (2 marks)¶(b) State four signs that a message may be a phishing message. (4 marks)¶(c) State four ways of keeping an online account safe. (4 marks) | (a) A trick in which false messages lead people to give away passwords or other private details [2].¶(b) Any four: unknown sender, spelling mistakes, false urgency, strange links, a request for a PIN or password, an offer that is too good to be true [4].¶(c) Any four: strong and different passwords, two-step sign-in, signing out on shared devices, updates, never sharing codes [4].

# Office Applications
25 s | In a spreadsheet, B7 refers to | column B, row 7 | row B, column 7 | sheet 7 | the seventh formula | The letter names the column and the number names the row.
26 a | A formula in C1 is =A1+B1. When it is copied to C2 it becomes | =A2+B2 | =A1+B1 | =B1+C1 | =A1+B2 | Relative references change with the position.
27 a | To stop a cell reference from changing when it is copied, write it as | $A$1 | #A#1 | A1! | &A&1 | The dollar signs make it absolute.
28 c | What does =IF(D4>=50,"Pass","Fail") show when D4 holds 49? | Fail | Pass | 49 | TRUE | 49 is not greater than or equal to 50.
`,
  SS2: `
# Algorithms and Programming
01 s | A diagram that shows the steps of an algorithm using symbols is a | flowchart | spreadsheet | storyboard | pie chart | Pseudocode shows the same steps in words.
02 a | Which are the three basic control structures in programming? | Sequence, selection and iteration | Input, output and storage | Start, stop and pause | Copy, cut and paste | Selection makes decisions and iteration repeats.
03 a | A program that translates a whole high-level program into machine code before it runs is | a compiler | an interpreter | an editor | a debugger | An interpreter translates and runs one line at a time.
04 a | A mistake that breaks the grammar of a programming language is a | syntax error | logic error | runtime error | rounding error | A logic error lets the program run but gives a wrong result.
05 a | In Python, which data type is “Lagos”? | String | Integer | Float | Boolean | Text in quotation marks is a string.
06 a | What does this Python line show?¶print(17 % 5) | 2 | 3 | 3.4 | 85 | % gives the remainder: 17 = 3 × 5 + 2.
07 c | What does this Python program show?¶x = 1¶while x < 20:¶    x = x * 3¶print(x) | 27 | 9 | 18 | 20 | x becomes 3, 9 and then 27, which is not less than 20.
08 c | What does this Python program show?¶names = ["Ada", "Bola", "Chi"]¶print(names[1]) | Bola | Ada | Chi | names | List positions start at 0.
09 c | Which value makes this condition true?¶age >= 18 and age < 60 | 18 | 60 | 17 | 61 | 18 is included and 60 is not.
T01 c 10 | (a) What is an algorithm?¶(b) Write an algorithm or pseudocode that reads three numbers and shows the largest.¶(c) State three differences between a compiler and an interpreter. | (a) A finite, ordered set of clear steps for solving a problem [2].¶(b) Start; read A, B, C; set Max to A; if B > Max set Max to B; if C > Max set Max to C; show Max; stop [5].¶(c) Whole program against line by line; compiled code runs faster; compiler makes an object file; compiler lists errors at the end, interpreter stops at the first [any three, 3].
T03 c 10 | Write a program in Python, or in pseudocode, that asks for ten scores and then shows the total, the average and the number of scores that are 50 or more. | Sets total and count to 0 [2].¶Loop that runs ten times [2].¶Reads a score as a number inside the loop [1].¶Adds the score to the total [1].¶Adds 1 to the count if the score is 50 or more [2].¶After the loop, shows the total, total ÷ 10 and the count [2].

# Databases
10 s | An organised collection of related data is a | database | browser | document | network | A school register kept on a computer is an example.
11 a | In a database table, a row is called a | record | field | key | query | A column is a field.
12 a | A field that identifies each record and is never repeated is the | primary key | foreign key | index page | caption | A student ID is a good primary key.
13 a | A request for certain information from a database is a | query | form | report | macro | It can choose, sort and combine records.
14 c | Two tables hold Students and Classes. The class ID stored in the Students table is a | foreign key | primary key of Students | duplicate record | file name | It links each student to a record in the other table.
T02 a 10 | (a) What is a database? (2 marks)¶(b) Explain the terms table, record, field and primary key. (4 marks)¶(c) State four advantages of a database over paper files. (4 marks) | (a) An organised collection of related data that can be searched and updated easily [2].¶(b) Table: data about one kind of thing in rows and columns. Record: one row. Field: one column. Primary key: a field whose value is different in every record. One mark each [4].¶(c) Any four: quick search, less repetition, easy to update, sharing, access control, easy backup [4].

# Web Development
15 a | Which language controls the colours and layout of a web page? | CSS | HTML | SQL | Python | HTML gives the structure and CSS the style.
16 a | Which tag links one page to another? | <a> | <img> | <h1> | <ul> | The address goes in its href attribute.
17 a | Which HTML tag gives the largest heading? | <h1> | <h6> | <head> | <title> | Headings go from h1 to h6.
18 c | An image does not show on a web page, but the words “School gate” appear in its place. These words come from the | alt attribute | src attribute | title tag | body tag | Alternative text also helps blind users.

# Networking and Hardware
19 a | A rule that computers follow so that they can exchange data is a | protocol | topology | bandwidth | packet | TCP/IP is the set used on the internet.
20 a | The amount of data that can pass through a connection in a second is its | bandwidth | latency | address | frequency of use | It is measured in bits per second.
21 a | A device that changes digital signals to a form that a telephone line can carry is a | modem | printer | scanner | repeater | The name comes from modulator and demodulator.
22 c | A file of 80 megabits is downloaded at 10 megabits per second. How long does it take? | 8 seconds | 800 seconds | 80 seconds | 0.8 seconds | 80 ÷ 10 = 8.

# Robotics, AI and Emerging Technology
23 s | Everyday objects that are connected to the internet form the | Internet of Things | Local Area Network | World Bank | blockchain only | Smart meters and smart watches are examples.
24 a | Teaching a computer to find patterns in data so that it improves by itself is | machine learning | data entry | word processing | formatting | Spam filters learn from examples.
25 a | A record of transactions shared among many computers and hard to change is a | blockchain | spreadsheet | firewall | cookie | It is the technology behind Bitcoin.
26 c | A company trains a face recognition system using only pictures of adult men. The system will probably | make more mistakes with women and children | work equally well for everybody | stop working | learn by itself to include others | Biased data gives biased results.

# Digital Business
27 a | A website's name, such as example.com, is its | domain name | IP address | hosting plan | browser | It is easier to remember than an IP address.
28 a | Raising the position of a website in search results is | SEO | SMS | USB | URL | It means search engine optimisation.
`,
  SS3: `
# Advanced Programming
01 s | A named block of code that does one task and can be used again is a | function | comment | variable | constant | It avoids writing the same code many times.
02 a | What does this Python program show?¶def double(n):¶    return n * 2¶print(double(7) + 1) | 15 | 16 | 14 | 71 | double(7) is 14, and 14 + 1 = 15.
03 a | In object-oriented programming, a plan from which objects are made is a | class | method | loop | string | A class Car may be used to make many car objects.
04 a | When one class takes on the features of another, it is | inheritance | iteration | encapsulation | compilation | Encapsulation keeps an object's data protected inside it.
05 c | What does this Python program show?¶marks = [40, 70, 55]¶best = marks[0]¶for m in marks:¶    if m > best:¶        best = m¶print(best) | 70 | 55 | 40 | 165 | The program keeps the largest value it has met.
06 c | A linear search looks for a name in an unsorted list of 1,000 names. At most how many comparisons are needed? | 1,000 | 10 | 500 | 1 | The name may be the last one, or not there at all. Binary search needs a sorted list.

# Software Development
07 s | The first stage of the software development life cycle is | requirements analysis | testing | maintenance | coding | The team finds out what the users need.
08 a | A model in which each stage is finished before the next begins is the | waterfall model | agile model | spiral of tests | prototype only | Agile works in short cycles with regular feedback.
09 a | Testing done by real users before a product is released is | beta testing | unit testing | debugging | compiling | Unit testing checks one small part of the code.
10 c | A client often changes her mind about what an app should do. The best approach is | agile, with short cycles and feedback | waterfall, with no changes allowed | coding without a plan | testing only at the end | Agile teams expect change.
T01 c 10 | (a) List the stages of the software development life cycle.¶(b) Explain three ways in which an organisation can protect its data.¶(c) Write an SQL query that shows the names and scores of all students in class “SS3A” from a table called results. | (a) Requirements analysis, design, coding or implementation, testing, deployment, maintenance [3].¶(b) Any three explained: backup, encryption, strong passwords and two-factor sign-in, firewall and antivirus, access control, staff training [4].¶(c) SELECT name, score FROM results WHERE class = 'SS3A'; [3].

# Networks and Security
11 a | Which of these is a valid IPv4 address? | 192.168.1.10 | 256.10.1.1 | 192.168.1 | 10.0.0.0.1 | It has four numbers, each from 0 to 255.
12 a | DNS is the service that | changes domain names to IP addresses | stores email | encrypts files | prints web pages | It works like a phone book for the internet.
13 a | A private, encrypted connection over a public network is a | VPN | LAN | URL | GPS | Staff use it to reach office systems from home.
14 a | Changing data into a form that only someone with the key can read is | encryption | compression | formatting | defragmentation | Messaging apps use it to protect chats.
15 c | A flood of false requests from many computers makes a website stop working. This is a | DDoS attack | phishing attack | virus scan | backup | It means distributed denial of service.
T02 a 10 | (a) What is encryption? (2 marks)¶(b) Distinguish between symmetric and asymmetric encryption. (4 marks)¶(c) State four measures that protect a school network. (4 marks) | (a) Changing data into a form that can be read only with the right key [2].¶(b) Symmetric: the same key locks and unlocks, and it is fast [2]. Asymmetric: a public key locks and a private key unlocks, so no secret key is sent [2].¶(c) Any four: firewall, strong passwords, updates, antivirus, user accounts with limits, backups, training of users [4].

# Databases and SQL
16 s | SQL is used to | work with databases | draw pictures | style web pages | edit videos | It means Structured Query Language.
17 a | Which SQL command gets data from a table? | SELECT | INSERT | DELETE | UPDATE | INSERT adds, UPDATE changes and DELETE removes records.
18 c | What does this query give?¶SELECT name FROM students WHERE score > 70 ORDER BY name; | Names of students who scored above 70, in alphabetical order | All students and their scores | Students who scored exactly 70 | The student with the highest score | WHERE chooses the rows, and ORDER BY sorts them.
19 c | Breaking a database into related tables so that data is not repeated is | normalisation | encryption | indexing | validation | It prevents errors when data is changed in one place but not another.

# Web, Cloud and IoT
20 a | The language that makes web pages respond to the user is | JavaScript | HTML | CSS | SQL | It runs inside the browser.
21 a | A web design that adjusts itself to phones and large screens is | responsive | static | absolute | animated | CSS media queries are often used.
22 a | A computer that is made by software inside another computer is a | virtual machine | mainframe | microchip | gateway | Many can run on one real server.
23 c | Which is the best example of a smart home system? | A sensor that switches lights off when a room is empty | A torch with new batteries | A wall clock | A radio that is always on | It senses, decides and acts without a person.
T03 a 10 | (a) What is cloud computing? (2 marks)¶(b) Name the three service models and give one example of each. (6 marks)¶(c) State one advantage and one risk of keeping data in the cloud. (2 marks) | (a) Using computing services such as storage and software over the internet instead of on one's own machine [2].¶(b) Software as a service, such as web mail; platform as a service, such as a site for running apps; infrastructure as a service, such as rented servers. One mark for the name and one for the example [6].¶(c) Advantage: access from anywhere, no hardware to buy, easy to grow. Risk: needs the internet, privacy, dependence on the provider [2].

# Data Protection and Projects
24 a | Having a second system that takes over when the first fails is | redundancy | piracy | latency | compression | It keeps services running.
25 a | A chart that shows the tasks of a project against time is a | Gantt chart | pie chart | flowchart | scatter graph | It shows when each task starts and ends.
26 a | Trello and Microsoft Project are used for | project management | photo editing | virus removal | video calls | They show who is doing what and by when.
27 c | A quantum computer differs from an ordinary one because it uses qubits, which can | be in a combination of 0 and 1 at the same time | only be 0 | store no data | work without any power | This lets it solve some problems much faster.
`,
});
