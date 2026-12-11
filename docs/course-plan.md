# Quantum path: course plan

A long, Duolingo-style course on the site, from a first qubit to current research. Lessons take about 10 minutes, one a day, mix short ideas with practice, keep bringing back earlier ideas, and save every mistake for spaced review. The site is static, so progress lives in the learner's browser.

The course page is `#/course`; lessons are `#/course/u1-l1` and so on; review is `#/course/review`. The picture book and the first two lessons of unit 1 are written. The rest of the outline is in `frontend/src/course/outline.ts` and shows on the course page as "coming soon".

## 1. What the research says, and what we borrow

| Idea | Evidence | How the course uses it |
| --- | --- | --- |
| Questions inside the reading, then spaced review | Quantum Country (Matuschak and Nielsen): readers who had recalled an answer over 5+ days were still right about 95% of the time months later, and the median full-year reader lapsed on about 2% of reviews (10 of 463) ([notes](https://notes.andymatuschak.org/z2Rv4RAjXUrwa3fMYn9Q1iR)). Prompts inside the essay lifted one-month recall on the hardest cards from 42% to about 70% ([notes](https://notes.andymatuschak.org/zHMuXkWrGpDVQ6j82YNK2iD)). | Every lesson alternates one-idea cards with questions. Missed questions go into a review pile on an expanding schedule. |
| Spaced and interleaved practice beats blocked practice | Rohrer et al. (2020): seventh-graders given mostly interleaved maths practice scored 61% on a surprise test a month later, against 38% for blocked practice; spacing also helped college precalculus ([Rohrer and Hartwig summary](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-spaced-and-interleaved-mathematics-practice-rohrer-hartwig.pdf)). | Each lesson reuses earlier concepts inside new questions, and review sessions shuffle items from different lessons so the learner has to recognise which idea applies. |
| Model forgetting per item | Duolingo's half-life regression (Settles and Meeder, ACL 2016): recall p = 2^(−Δ/h), with half-life h learned from a learner's history; it cut prediction error by 45% or more against Leitner boxes ([paper](https://preview.aclanthology.org/fix_video/P16-1174.pdf)). FSRS is an open, MIT-licensed successor used by Anki, with a TypeScript port ([repo](https://www.github.com/open-spaced-repetition/free-spaced-repetition-scheduler)). | Mistakes use simple Leitner boxes (1, 3, 7, 14, 30 days). Each concept also has a half-life that doubles on a right answer on a new day and halves on a wrong one; concepts whose strength drops under 50% are pulled into review. FSRS is the upgrade path once there is enough data. |
| Target the known misconceptions, and have learners commit to an answer first | Hu, Li and Singh (Pittsburgh) found students confuse N with 2^N, call any superposition entangled, think one qubit's measurement yields more than one bit, forget collapse after a first measurement, and propose non-unitary "gates". Their guided-inquiry tutorial, which asks students to commit to an answer before explaining, improved most of these ([arXiv:2408.04859](https://arxiv.org/pdf/2408.04859)). | Wrong options are the real misconceptions, and "Predict first" questions come before the explanation. Lesson 1 already covers one-bit readout, collapse and squaring amplitudes. |
| Work through gates step by step before shortcuts | Plueger, Wilcox, Pollock and Passante (2026): students over-applied "CNOT doesn't change the control qubit" to superposed inputs; applying the gate state by state was the reliable base to build shortcuts on ([arXiv:2604.16624](https://arxiv.org/pdf/2604.16624)). | The circuit builder shows the state after every gate. Unit 4 will teach CNOT by stepping through inputs, then test the shortcut on cases where it fails. |
| Playful, composable simulations | Quantum Flytrap's Virtual Lab builds experiments from drag-and-drop pieces and draws amplitudes so size shows probability and hue shows phase, which also works for colour-blind users ([arXiv:2203.13300](https://ar5iv.labs.arxiv.org/html/2203.13300)). A review of nine quantum games and tools, including Hello Quantum, Quantum Odyssey and ScienceAtHome, gives guidelines for using them in teaching ([arXiv:2202.07756](https://arxiv.org/abs/2202.07756v3)). IBM's interactive Qiskit textbook found readers wanted to change values and see results, and also wanted a short maths refresher ([arXiv:2012.09629](https://ar5iv.labs.arxiv.org/html/2012.09629)). | Each unit gets one interactive demo or game (list below). Unit 2 is the maths refresher, kept optional for learners who test out. |
| Start concrete and playful, then formalise | Picture-book introductions to quantum ideas for young children use one simple object per page (a ball, a coin) and no maths; starting concrete and moving to the abstract is "concreteness fading", which a review of maths and science teaching studies found helps learners transfer what they learn (Fyfe, McNeil, Son and Goldstone, Educational Psychology Review, 2014). | The course opens with an optional picture book: five short lessons of big pictures, toys and plain words, with no numbers or notation. Our pictures and text are our own. |
| Short lessons, a visible path, streaks and built-in review | Duolingo's method: learn by doing, personalised practice, bite-sized lessons with points and streaks ([blog](https://blog.duolingo.com/duolingo-teaching-method)); its path mixes new lessons with review and ends units with harder challenges ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design)). | A path of lesson circles per unit, XP, a daily goal and a streak, a unit review at the end of every unit and a checkpoint at the end of every section. |

## 2. The plan

Seven parts, 55 units, 281 lessons, plus an optional five-lesson picture book at the very start. At one 10-minute lesson a day that is 281 days: about 40 weeks, or 9 months. A learner who sets a 20-minute goal finishes in about 20 weeks.

Quantum mechanics needs a lot of math and physics, so the plan has three tracks. Thirty units teach quantum computing itself (147 lessons). Fourteen math units (77 lessons) and eleven physics units (57 lessons) teach the foundations. Each foundation unit sits just before the first quantum unit that needs it, not in a block at the start, so the learner meets each tool when it is about to be used (complex numbers just before the Bloch sphere, eigenvalues just before phase estimation, number theory just before Shor). No background is assumed beyond school algebra.

Each unit ends with a unit review; each part ends with a checkpoint that lets a learner test out of it. The "Go deeper" links come from the site's Learn page. The foundation units also link to free math and physics material that the Learn page doesn't cover (3Blue1Brown, MIT OpenCourseWare 18.05, 18.06 and 8.04, and the Feynman Lectures).

| Part | Level | Lessons, weeks at 10 min a day | Units (**M** math, **P** physics) |
| --- | --- | --- | --- |
| 1. First steps | Beginner | 27, ~4 (plus the picture book) | Picture book (optional) · Bits and qubits · **M** Probability and shots · **M** Angles, waves and exponents · **P** Light and polarization · **M** Complex numbers |
| 2. The language of qubits | Beginner | 43, ~6 | **M** Vectors and states · **M** Matrices and gates · **P** Spin and magnets · Single-qubit gates · **M** Tensor products · Two qubits and entanglement · **P** Bell's theorem · Your first real circuits |
| 3. Circuits and first algorithms | Beginner | 29, ~4 | **P** Waves and the double slit · Interference · Quantum protocols · **M** Bits, logic and cost · Oracle algorithms · Universality and compiling |
| 4. Core algorithms | Intermediate | 54, ~8 | **M** Fourier analysis · Quantum Fourier transform · **M** Eigenvalues and eigenvectors · **P** Observables and uncertainty · Phase estimation · **M** Number theory for Shor · Shor's algorithm · Grover's search · **P** Energy and time evolution · Simulating physics · What a speedup means |
| 5. Noise and error correction | Intermediate | 54, ~8 | **M** The operator toolkit · Mixed states · **P** The environment and decoherence · Noise · **M** Statistics for experiments · Error mitigation · **M** Information and classical codes · Error-correcting codes · The surface code · Fault tolerance |
| 6. Building quantum computers | Intermediate | 39, ~6 | **P** Oscillators and superconductors · Superconducting qubits · **P** Atoms and light · **P** Trapping and cooling · Atoms and ions · Photons, spins and topology · Measuring progress · Simulating quantum computers |
| 7. Applications and the frontier | Advanced | 35, ~5 | **P** Electrons in molecules · Chemistry and materials · **M** Optimization and gradients · Optimization and machine learning · Cryptography · Quantum advantage · The research frontier |

How it draws on the rest of the site: Hardware and Trends feed the noise, hardware and progress units; Applications feeds Shor's resource estimates, chemistry, optimisation and the advantage unit; Policy feeds the cryptography unit; Facilities feeds the hardware units; Papers feeds the last unit, which will write a few questions about a new paper each week.

## 3. The picture book

Part 1 opens with "Quantum picture book", an optional unit for anyone who wants the ideas before the math. Each page is one big picture and a line or two of large text, and every lesson has a toy to play with before Continue unlocks. Questions use picture cards where they can. No numbers, kets or formulas.

| Lesson | The idea | Toy |
| --- | --- | --- |
| Tiny things | Everything is made of atoms, far too small to see, and tiny things follow quantum rules | Zoom from a ball to sand to atoms to one atom |
| Spinning coins | A flat coin is a bit (0 or 1); a spinning coin is our picture of a qubit, "a bit of both" | Spin a coin and look |
| Looking changes things | Looking (measuring) stops the spin; looking again gives the same face; a leaning spin sets the odds | Look and look again; a coin that lands on 0 three times in four |
| Waves that cancel | Waves add up or cancel; a quantum computer makes wrong answers cancel (not "tries every answer at once") | Slide one wave against another to find a big wave and a flat line |
| Twin coins | Entangled pairs always match, even far apart, but can't carry a message | Look at both twins again and again |

The analogies are labelled as pictures, and the lessons flag where they stop working (a real qubit isn't a coin; twins are stranger than glued coins), so unit 1 can build on them without having to undo them. Skipping is built in: unit 1 is open from the start, the next-lesson button stops suggesting the picture book once a learner starts unit 1, and the picture book counts toward progress only if the learner starts it, so skipping it never leaves the path short of 100%. Finishing it earns a "Story time" badge.

## 4. Lesson format

- About 10 minutes: two to four idea cards and nine to eleven questions, plus up to two warm-up questions from the review pile. `estimateMinutes()` in `tracker.ts` gives a rough check (the two sample lessons come to about 9 and 10 minutes before warm-ups and retries).
- Question types built so far: multiple choice (and true or false), fill in a number, match pairs, put cards in order (with a card that doesn't belong, tap or drag), circuit puzzles (drag or tap gates onto a wire, see the state after each gate, run 100 shots), and a lab (turn a dial or drag the state arrow, measure once to see the collapse, run shots).
- Planned types: spot the error in a worked calculation, predict-then-run with a simulator, Bloch-sphere targets ("rotate the arrow to |−⟩"), syndrome puzzles, and short code-reading questions for Qiskit.
- Check, then feedback with the reason, right or wrong. A wrong answer comes back at the end of the lesson (up to three tries) and goes into the review pile.
- Lessons unlock in order. A finished lesson can be replayed for practice.

## 5. Progress, streaks and badges (kept in the browser)

Stored under one `localStorage` key, `qe-course-v1`. Nothing is sent anywhere.

- **Daily goal in minutes:** 5, 10 (default, about one lesson), 15 or 20. Time on task is measured per lesson, capped at 15 minutes so a tab left open doesn't count.
- **Streak:** days in a row with at least one finished lesson or review. Every 7 days in a row earns a rest day (up to 2). A rest day covers a missed day instead of breaking the streak, which suits a 10-minutes-a-day habit with the odd busy day. The best streak is kept.
- **XP:** 10 for a new lesson, 5 more for no mistakes, 5 for a replay, 10 for a review session.
- **Course tracker:** percent of the path done, lessons and units done, and the days left at the learner's own goal, with a finish month. Progress bars for each track (quantum, math, physics), and a course map with one square per unit, coloured by track: outlined (not started), faded (started), ticked (done) or crowned (mastered). Tapping a square opens that unit.
- **Mastery:** a unit is done when all its lessons are done, and mastered when every question missed in it has also come back right five times in spaced review. So mastery reflects the review pile, not just finishing.
- **Badges (29):** first lesson; perfect lessons (1 and 10); streaks (3, 7, 30, 100 days); time learning (1 and 10 hours); review sessions (1 and 25); 10 missed questions reviewed until they stick; first unit done; units mastered (1 and 10); first math unit and all math foundations; first physics unit and all physics foundations; one for each of the seven parts; XP (500 and 2,000); and the whole path. Locked badges show how close they are ("4/7 days"). New badges appear on the finish screen of the lesson that earned them.
- **Best score** per lesson, shown on the path (a star for 100%).
- Later: a "copy my progress" code to move between devices.

## 6. Mistake tracker and spaced review

- Every question answered wrong on its first try goes into the review pile under `lessonId:questionId`.
- A fresh mistake can be reviewed the same day. Each right answer in review moves it up a box: it comes back after 1, 3, 7, 14 and then 30 days, and after five right answers it counts as mastered. A wrong answer in review sends it back to the start.
- Starting a new lesson pulls in up to two due mistakes from earlier lessons as a warm-up, so mistakes come back even for learners who never open review.
- Review sessions take every due mistake, top up to eight items with questions on the concepts that are fading, and shuffle them.
- The course page shows the pile (due, learning, mastered) and a "How well you remember" bar per concept.

## 7. Reusing earlier lessons

Every question is tagged with the concepts it uses. Each new lesson declares what it builds on and practises the earlier concepts inside its new questions, the way a language course keeps reusing old words in new sentences. In the sample, lesson 2 opens with a lesson 1 warm-up, asks for the probability of a minus-sign amplitude (lesson 1's squaring rule on lesson 2's H gate), uses shots to check a circuit, and ends on a question that only works if you remember that measuring collapses the state. Those questions carry a small "From lesson 1" label.

## 8. Interactive demos and games

One per unit, placed where it teaches the idea:

| Unit | Demo or game |
| --- | --- |
| Bits and qubits | Quantum coin lab (built) and the one-wire circuit builder (built) |
| The math toolkit | Matrix machine: drop a state in, watch the matrix act on it |
| Single-qubit gates | Rotatable Bloch sphere; gates animate the arrow |
| Two qubits | Correlation game: measure two qubits many times and spot entanglement |
| First real circuits | Drag-and-drop builder for up to three qubits |
| Interference | Interferometer puzzle: place beam splitters so the photon always reaches the target |
| Protocols | Eavesdropper game for BB84 |
| Oracle algorithms | Guess the hidden string, classical against one quantum query |
| Universality | Gate golf: rebuild a target gate in as few moves as possible |
| QFT | Clock-hand view of the QFT on three qubits |
| Shor | Period finder for small numbers |
| Grover | Amplitude bars that grow round by round, with an overshoot warning |
| Noise | Noisy coin: turn up the noise and watch a Bell pair fade |
| Codes and surface code | Syndrome puzzle, then a small surface-code decoder game |
| Atoms and ions | Tweezer puzzle: rearrange atoms into a full grid |

## 9. Building it out

1. Finish unit 1 (three more lessons and the unit review), then part 1 with its probability, angles, light and complex-number units. That is 27 lessons, about four weeks of daily learning.
2. Add the Bloch sphere and two-qubit simulators, which sections 1 and 2 need.
3. Write content in the same TypeScript format (`frontend/src/course/lessons/`), one file per lesson, each question tagged with concepts.
4. Add the progress code for moving devices, and consider FSRS for review timing once the course is longer.
