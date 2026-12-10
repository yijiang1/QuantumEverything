// The whole course plan, from a first qubit to current research. Each unit lists its lessons,
// the interactive demo planned for it, the free resources on the Learn page that go deeper
// (ids from learn.json) and the pages of this site it draws on. Lessons become playable as
// their content is written in lessons/.
import type { SectionPlan } from './types'

const u = (n: number, titles: string[]) => titles.map((title, i) => ({ id: `u${n}-l${i + 1}`, title }))

export const OUTLINE: SectionPlan[] = [
  {
    id: 's1', title: 'First steps', level: 'beginner',
    summary: 'Qubits, measurement, gates and entanglement, with no physics needed and only school algebra.',
    units: [
      {
        id: 'u1', title: 'Bits and qubits',
        summary: 'What a qubit is, how measuring it works, and your first two gates.',
        lessons: u(1, ['Bits, qubits and measurement', 'Your first gates: X and H', 'Measuring again and again', 'Negative amplitudes', 'Unit review']),
        demo: 'Quantum coin lab: dial a state, measure once or run 100 shots',
        resources: ['quantum-country', 'ibm-basics-of-quantum-information', 'ekert-introduction-to-qis', 'quantum-computing-for-the-quantum-curious'],
      },
      {
        id: 'u2', title: 'The math toolkit',
        summary: 'Just enough complex numbers, vectors and matrices, taught through qubits.',
        lessons: u(2, ['Complex numbers in five minutes', 'States as vectors', 'Gates as matrices', 'Normalization and inner products', 'Unit review']),
        demo: 'Matrix machine: drop a state in, watch the matrix act on it',
        resources: ['nielsen-quantum-computing-for-the-determined', 'msr-quantum-computing-for-computer-scientists', 'qworld-bronze', 'tudelft-ocw-fundamentals-of-quantum-information'],
      },
      {
        id: 'u3', title: 'Single-qubit gates',
        summary: 'Phase, rotations and the Bloch sphere picture of one qubit.',
        lessons: u(3, ['Z and phase', 'The Bloch sphere', 'Rotations', 'S, T and gate sequences', 'Unit review']),
        demo: 'Bloch sphere you can rotate; gates animate the arrow',
        resources: ['pennylane-codebook', 'quirk', 'microsoft-quantum-katas'],
        pages: [{ to: '/', label: 'The Bloch sphere on the home page' }],
      },
      {
        id: 'u4', title: 'Two qubits and entanglement',
        summary: 'Four amplitudes, the CNOT gate and Bell states, with the common traps called out.',
        lessons: u(4, ['Two qubits, four amplitudes', 'Product states', 'CNOT step by step', 'Bell states', 'Entanglement is not messaging', 'Unit review']),
        demo: 'Correlation game: measure two qubits many times and spot entanglement',
        resources: ['ibm-basics-of-quantum-information', 'qutech-qutube', 'quantum-country'],
      },
      {
        id: 'u5', title: 'Your first real circuits',
        summary: 'Read circuit diagrams, build them by hand and run them in a simulator and on cloud hardware.',
        lessons: u(5, ['Reading circuit diagrams', 'Build it in Quirk', 'Shots and histograms', 'Your first Qiskit program', 'Section checkpoint']),
        demo: 'Drag-and-drop circuit builder for up to three qubits',
        resources: ['quirk', 'ibm-quantum-learning', 'qiskit-youtube', 'quantum-inspire', 'microsoft-learn-azure-quantum-path', 'cirq-tutorials', 'aws-braket-examples'],
        pages: [{ to: '/facilities', label: 'Testbeds open to outside users' }],
      },
    ],
  },
  {
    id: 's2', title: 'Circuits and first algorithms', level: 'beginner',
    summary: 'Interference, protocols and the first algorithms that beat classical ones on oracle problems.',
    units: [
      {
        id: 'u6', title: 'Interference',
        summary: 'Why amplitudes cancel, why phase matters and what phase kickback is.',
        lessons: u(6, ['Paths that cancel', 'Phase you can and can’t see', 'Phase kickback', 'Unit review']),
        demo: 'Interferometer game: place beam splitters so the photon always hits the target',
        resources: ['quantum-country', 'ekert-introduction-to-qis', 'quirk'],
      },
      {
        id: 'u7', title: 'Quantum protocols',
        summary: 'No-cloning, teleportation, superdense coding and quantum key distribution.',
        lessons: u(7, ['No-cloning', 'Teleportation', 'Superdense coding', 'BB84 key distribution', 'Unit review']),
        demo: 'Eavesdropper game: try to read a BB84 key without being caught',
        resources: ['ekert-introduction-to-qis', 'qworld-bronze', 'waterloo-iqc-qic710-videos', 'wilde-quantum-shannon-theory'],
      },
      {
        id: 'u8', title: 'Oracle algorithms',
        summary: 'Deutsch–Jozsa, Bernstein–Vazirani and Simon: the first proofs of a quantum edge.',
        lessons: u(8, ['Oracles as black boxes', 'Deutsch–Jozsa', 'Bernstein–Vazirani', 'Simon’s problem', 'Unit review']),
        demo: 'Guess the hidden string: classical queries against one quantum query',
        resources: ['ibm-fundamentals-of-quantum-algorithms', 'qiskit-understanding-quantum-information-videos', 'microsoft-quantum-katas', 'aaronson-intro-qis-notes'],
      },
      {
        id: 'u9', title: 'Universality and compiling',
        summary: 'Which gate sets can build any circuit, and what compilers do to fit real chips.',
        lessons: u(9, ['Universal gate sets', 'Clifford and T', 'Breaking gates down', 'Depth, width and cost', 'Unit review']),
        demo: 'Gate golf: rebuild a target gate in as few moves as you can',
        resources: ['quantinuum-pytket-docs', 'stanford-cs269q', 'qiskit-tutorials'],
      },
    ],
  },
  {
    id: 's3', title: 'Core algorithms', level: 'intermediate',
    summary: 'The Fourier transform, phase estimation, Shor, Grover and simulating physics.',
    units: [
      {
        id: 'u10', title: 'The quantum Fourier transform',
        summary: 'From the discrete Fourier transform to the QFT circuit and its cost.',
        lessons: u(10, ['Frequencies and periods', 'The QFT circuit', 'Why the QFT is fast', 'Unit review']),
        demo: 'Clock-hand view of the QFT on three qubits',
        resources: ['ibm-fundamentals-of-quantum-algorithms', 'de-wolf-lecture-notes', 'mit-8-370x', 'berkeley-vazirani-quantum-computation'],
      },
      {
        id: 'u11', title: 'Phase estimation',
        summary: 'Reading an eigenvalue’s phase, and how precision grows with qubits.',
        lessons: u(11, ['Eigenstates and phases', 'The phase estimation circuit', 'Precision and qubits', 'Unit review']),
        resources: ['ibm-fundamentals-of-quantum-algorithms', 'cmu-odonnell-quantum-computation'],
      },
      {
        id: 'u12', title: 'Shor’s algorithm',
        summary: 'Factoring as period finding, and what breaking RSA would really take.',
        lessons: u(12, ['Factoring and periods', 'Modular exponentiation', 'Putting Shor together', 'What RSA-2048 would need', 'Unit review']),
        demo: 'Period finder: try small numbers and watch the period appear',
        resources: ['de-wolf-lecture-notes', 'mit-ocw-18-435j', 'childs-quantum-algorithms-notes'],
        pages: [{ to: '/applications', label: 'Published resource estimates' }],
      },
      {
        id: 'u13', title: 'Grover’s search',
        summary: 'Amplitude amplification, the quadratic speedup and where it stops helping.',
        lessons: u(13, ['Search as a game', 'Oracle and diffuser', 'How many rounds', 'Limits of the speedup', 'Unit review']),
        demo: 'Amplitude bars that grow round by round, with an overshoot warning',
        resources: ['ibm-fundamentals-of-quantum-algorithms', 'pennylane-codebook'],
      },
      {
        id: 'u14', title: 'Simulating physics',
        summary: 'Hamiltonians, Trotter steps and why simulation is the oldest use case.',
        lessons: u(14, ['Hamiltonians and time', 'Trotter steps', 'Errors and step size', 'Beyond Trotter', 'Unit review']),
        resources: ['lin-lin-quantum-algorithms-scientific-computation', 'qutip-tutorials'],
      },
      {
        id: 'u15', title: 'What a speedup means',
        summary: 'Complexity classes, oracle against real speedups, and classical algorithms catching up.',
        lessons: u(15, ['BQP in plain words', 'Oracle and real speedups', 'Dequantization', 'Section checkpoint']),
        resources: ['aaronson-quantum-computing-since-democritus', 'mit-ocw-6-845', 'simons-quantum-summer-cluster-2023'],
      },
    ],
  },
  {
    id: 's4', title: 'Noise and error correction', level: 'intermediate',
    summary: 'Why real qubits fail, how to measure it, and how codes turn noisy qubits into reliable ones.',
    units: [
      {
        id: 'u16', title: 'Mixed states',
        summary: 'Density matrices, partial trace and fidelity.',
        lessons: u(16, ['Uncertainty you can’t see in a ket', 'Density matrices', 'Partial trace', 'Fidelity', 'Unit review']),
        resources: ['ibm-general-formulation-of-quantum-information', 'watrous-theory-of-quantum-information'],
      },
      {
        id: 'u17', title: 'Noise',
        summary: 'T1 and T2, noise channels, readout errors and benchmarking.',
        lessons: u(17, ['Losing energy: T1', 'Losing phase: T2', 'Noise channels', 'Benchmarking gates', 'Unit review']),
        demo: 'Noisy coin: turn up the noise and watch a Bell pair fade',
        resources: ['ibm-quantum-computing-in-practice', 'qutip-tutorials'],
        pages: [{ to: '/hardware', label: 'Fidelities of today’s machines' }, { to: '/trends', label: 'Coherence and gate error over time' }],
      },
      {
        id: 'u18', title: 'Error mitigation',
        summary: 'Getting better answers from noisy machines without full error correction.',
        lessons: u(18, ['Readout mitigation', 'Zero-noise extrapolation', 'Probabilistic error cancellation', 'Utility-scale experiments', 'Unit review']),
        resources: ['qiskit-tutorials', 'ibm-utility-scale-quantum-computing'],
      },
      {
        id: 'u19', title: 'Error-correcting codes',
        summary: 'Repetition codes, Shor’s code, stabilizers and syndromes.',
        lessons: u(19, ['The repetition code', 'Phase flips too', 'Shor’s nine-qubit code', 'Stabilizers', 'Syndromes and decoding', 'Unit review']),
        demo: 'Syndrome puzzle: find the flipped qubit from the checks alone',
        resources: ['ibm-foundations-of-quantum-error-correction', 'gottesman-surviving-as-a-quantum-computer', 'gottesman-qec-perimeter-2018'],
      },
      {
        id: 'u20', title: 'The surface code',
        summary: 'The lattice, decoding, the threshold and the first below-threshold experiments.',
        lessons: u(20, ['A grid of checks', 'Logical qubits', 'Decoders', 'Thresholds', 'Below threshold in practice', 'Unit review']),
        demo: 'Surface-code decoder game on a small grid',
        resources: ['google-coursera-quantum-error-correction', 'google-quantum-ai-youtube'],
        pages: [{ to: '/trends', label: 'Error-correction milestones' }],
      },
      {
        id: 'u21', title: 'Fault tolerance',
        summary: 'Logical gates, magic states, lattice surgery and resource estimates.',
        lessons: u(21, ['Transversal gates', 'Magic states', 'Lattice surgery', 'Counting the cost', 'Section checkpoint']),
        resources: ['caltech-ph219-preskill', 'mit-8-371x', 'quantinuum-guppy-docs'],
      },
    ],
  },
  {
    id: 's5', title: 'Building quantum computers', level: 'intermediate',
    summary: 'How the main kinds of hardware work, and how to read claims about them.',
    units: [
      {
        id: 'u22', title: 'Superconducting qubits',
        summary: 'Transmons, microwave control, readout, couplers and the fridge.',
        lessons: u(22, ['Circuits that act like atoms', 'Control and readout', 'Coupling qubits', 'Cold and wired', 'Unit review']),
        resources: ['qutech-qutube', 'technion-quantum-online-courses', 'ezratty-understanding-quantum-technologies'],
        pages: [{ to: '/hardware', label: 'Machines and roadmaps' }, { to: '/companies', label: 'Companies building them' }],
      },
      {
        id: 'u23', title: 'Atoms and ions',
        summary: 'Trapped ions, neutral atoms in tweezers and Rydberg gates.',
        lessons: u(23, ['Trapped ions', 'Neutral atoms', 'Rydberg gates', 'Moving qubits around', 'Unit review']),
        demo: 'Tweezer puzzle: rearrange atoms into a full grid',
        resources: ['pasqal-pulser-docs', 'ezratty-understanding-quantum-technologies'],
        pages: [{ to: '/facilities', label: 'Labs on the world map' }],
      },
      {
        id: 'u24', title: 'Photons, spins and topology',
        summary: 'Photonic, spin and topological approaches, and how to judge each claim.',
        lessons: u(24, ['Photonic qubits', 'Spin qubits in silicon', 'Topological qubits', 'Unit review']),
        resources: ['ezratty-understanding-quantum-technologies', 'qutech-qutube'],
      },
      {
        id: 'u25', title: 'Measuring progress',
        summary: 'Qubit count against quality, fidelity, quantum volume and roadmaps.',
        lessons: u(25, ['More qubits or better qubits', 'Fidelity and error rates', 'Benchmarks', 'Reading a roadmap', 'Unit review']),
        pages: [{ to: '/hardware', label: 'Hardware' }, { to: '/trends', label: 'Trends' }],
        resources: ['ezratty-understanding-quantum-technologies'],
      },
      {
        id: 'u26', title: 'Simulating quantum computers',
        summary: 'State vectors, tensor networks and GPU simulators, and where they run out.',
        lessons: u(26, ['State vectors and memory', 'Tensor networks', 'GPU simulators', 'Section checkpoint']),
        resources: ['tensorcircuit-ng-tutorials', 'nvidia-cuda-q-docs', 'qutip-tutorials'],
      },
    ],
  },
  {
    id: 's6', title: 'Applications and the frontier', level: 'advanced',
    summary: 'What quantum computers are for, what is still a claim, and how to read new research.',
    units: [
      {
        id: 'u27', title: 'Chemistry and materials',
        summary: 'Variational methods, phase estimation for chemistry and the resources they need.',
        lessons: u(27, ['Why molecules are hard', 'VQE and ansatz choice', 'Phase estimation for chemistry', 'Resource estimates', 'Unit review']),
        resources: ['quantum-native-dojo', 'pennylane-demos', 'nvidia-cuda-q-academic', 'enccs-quantum-autumn-school-2024'],
        pages: [{ to: '/applications', label: 'Applications' }],
      },
      {
        id: 'u28', title: 'Optimization and machine learning',
        summary: 'QAOA, annealing and quantum machine learning, with the honest caveats.',
        lessons: u(28, ['QAOA', 'Quantum annealing', 'Quantum machine learning', 'Barren plateaus', 'Unit review']),
        resources: ['pennylane-demos', 'cern-practical-intro-quantum-computing', 'mindspore-quantum'],
        pages: [{ to: '/applications', label: 'Claims and challenges' }],
      },
      {
        id: 'u29', title: 'Cryptography',
        summary: 'What Shor threatens, post-quantum standards and quantum key distribution.',
        lessons: u(29, ['What Shor breaks', 'Harvest now, decrypt later', 'Post-quantum standards', 'Quantum key distribution', 'Unit review']),
        resources: ['waterloo-iqc-qic710-videos', 'nju-quantum-information-mooc'],
        pages: [{ to: '/policy', label: 'Laws, standards and agency news' }],
      },
      {
        id: 'u30', title: 'Quantum advantage',
        summary: 'Sampling experiments, classical comebacks and how to judge an advantage claim.',
        lessons: u(30, ['Random circuit sampling', 'Classical comebacks', 'Utility claims', 'Judging a claim', 'Unit review']),
        pages: [{ to: '/applications', label: 'Real today, coming soon, still hard' }, { to: '/news', label: 'News' }],
        resources: ['simons-quantum-summer-cluster-2023'],
      },
      {
        id: 'u31', title: 'The research frontier',
        summary: 'qLDPC codes, logical-qubit experiments, early fault-tolerant algorithms and reading new papers.',
        lessons: u(31, ['qLDPC codes', 'Logical-qubit experiments', 'Early fault-tolerant algorithms', 'How to read an arXiv paper', 'Final checkpoint']),
        demo: 'Paper of the week: questions written about a new paper from the Papers page',
        resources: ['caltech-ph219-preskill', 'childs-quantum-algorithms-notes'],
        pages: [{ to: '/papers', label: 'New papers' }, { to: '/trends', label: 'Trends' }],
      },
    ],
  },
]
