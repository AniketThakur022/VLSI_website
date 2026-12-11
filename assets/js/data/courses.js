/**
 * Course catalog — single source of truth for every course list and course page on the site.
 *
 * HOW TO EDIT
 *  - Add / remove / reorder objects in `courses`. The home page tabs, the catalog page,
 *    the course detail pages and the enquiry-form dropdown all update automatically.
 *  - `slug` becomes the page URL: course.html?c=<slug>  (keep it lowercase-with-dashes).
 *  - `icon` must be a name defined in assets/js/icons.js.
 *
 * BUSINESS FACTS — FILL THESE IN (they are null on purpose; null = not shown on the site):
 *  - format:    e.g. 'Live online', 'Classroom (City)', 'Hybrid'
 *  - duration:  e.g. '16 weeks'
 *  - nextBatch: e.g. '12 Jan 2027'
 *  - fee:       e.g. '₹35,000 (incl. GST)'  — displayed exactly as written
 *
 * The curriculum text below is a draft of standard industry topics for each domain.
 * Review it against what your instructors will actually teach before launch.
 */
window.COURSE_CATALOG = {
  types: {
    career: {
      label: 'Career program',
      plural: 'Career programs',
      blurb: 'In-depth, job-oriented programs that take you from fundamentals to a specialization, with labs and portfolio projects.'
    },
    masterclass: {
      label: 'Master class',
      plural: 'Master classes',
      blurb: 'Focused deep-dives on one advanced skill — built for working engineers who want to go further in their current domain.'
    },
    project: {
      label: 'Project',
      plural: 'Projects',
      blurb: 'Guided, portfolio-grade projects you can demo, publish on GitHub and confidently explain in interviews.'
    }
  },

  domains: {
    foundations: { label: 'Foundations', color: '#34d399' },
    frontend: { label: 'Front-end', color: '#22d3ee' },
    backend: { label: 'Back-end', color: '#818cf8' },
    dft: { label: 'DFT & test', color: '#fbbf24' },
    analog: { label: 'Analog', color: '#fb7185' },
    fpga: { label: 'FPGA', color: '#2dd4bf' },
    scripting: { label: 'Scripting', color: '#cbd5e1' }
  },

  levels: ['Beginner', 'Intermediate', 'Advanced'],

  audiences: {
    students: 'Students & freshers',
    professionals: 'Working professionals'
  },

  courses: [
    /* ------------------------------------------------------------------ CAREER PROGRAMS */
    {
      slug: 'vlsi-foundations',
      title: 'VLSI Foundations',
      type: 'career',
      domains: ['foundations'],
      level: 'Beginner',
      audience: ['students'],
      icon: 'gate',
      tagline: 'Digital electronics, CMOS and Verilog from first principles — the launchpad for every VLSI track.',
      summary: 'A structured on-ramp for students and freshers. Rebuild your digital-electronics fundamentals, understand how CMOS transistors become logic gates, write your first synthesizable Verilog, and learn the complete chip design flow so you can choose a specialization with confidence.',
      outcomes: [
        'Analyse and design combinational and sequential logic',
        'Explain CMOS inverter operation, noise margins and propagation delay',
        'Write and simulate synthesizable Verilog for common building blocks',
        'Describe every stage of the ASIC flow, from specification to tape-out',
        'Work confidently with Linux, a code editor, a simulator and waveforms'
      ],
      modules: [
        { title: 'Number systems & Boolean algebra', topics: ['Binary, hex & two’s complement', 'Boolean laws & De Morgan’s theorems', 'K-maps & logic minimization', 'Universal gates'] },
        { title: 'Combinational logic', topics: ['Adders & subtractors (ripple, carry-lookahead)', 'Multiplexers, decoders & encoders', 'Comparators & parity', 'Hazards & glitches'] },
        { title: 'Sequential logic', topics: ['Latches vs flip-flops', 'Setup, hold & clock-to-Q', 'Counters & shift registers', 'FSM design: Moore & Mealy'] },
        { title: 'CMOS fundamentals', topics: ['MOSFET operation & regions', 'CMOS inverter VTC & noise margins', 'Static CMOS gates & sizing', 'Dynamic, short-circuit & leakage power'] },
        { title: 'Verilog essentials', topics: ['Modules, ports & data types', 'Continuous vs procedural assignments', 'Blocking vs non-blocking', 'Writing simple testbenches'] },
        { title: 'The chip design flow', topics: ['Spec → RTL → verification → synthesis', 'DFT, physical design & sign-off', 'Front-end vs back-end roles', 'Fabless, foundry, EDA & IP ecosystem'] },
        { title: 'Tools & workflow', topics: ['Linux command-line essentials', 'Editors for HDL', 'Simulating & reading waveforms', 'Git basics'] }
      ],
      projects: ['Traffic-light controller FSM in Verilog', '8-bit ALU with a self-checking testbench'],
      skills: ['Digital logic', 'CMOS', 'Verilog', 'Linux', 'Git', 'Waveform debug'],
      roles: ['Prepares you for every VLSI specialization track'],
      prerequisites: 'Basic electronics from an ECE/EEE/EIE (or related) curriculum. No prior VLSI experience needed.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'rtl-design',
      title: 'RTL Design & Integration',
      type: 'career',
      domains: ['frontend'],
      level: 'Intermediate',
      audience: ['students', 'professionals'],
      icon: 'rtl',
      tagline: 'Write clean, synthesizable Verilog/SystemVerilog RTL and take it through lint, CDC and synthesis.',
      summary: 'Learn to design digital blocks the way production teams do: from micro-architecture and timing diagrams to synthesizable RTL that passes lint, crosses clock domains safely and meets timing after synthesis.',
      outcomes: [
        'Translate a specification into a micro-architecture and timing diagrams',
        'Write synthesizable, reusable RTL with parameters and generate blocks',
        'Design FSMs, pipelines, FIFOs and arbiters',
        'Handle clock-domain crossings with synchronizers and async FIFOs',
        'Run lint, read synthesis reports and fix timing-critical paths'
      ],
      modules: [
        { title: 'SystemVerilog for design', topics: ['always_ff, always_comb & always_latch', 'Parameters, generate & packages', 'Structs, enums & interfaces', 'Coding for synthesis vs simulation'] },
        { title: 'Micro-architecture', topics: ['Reading specs & drawing timing diagrams', 'Datapath vs control partitioning', 'Pipelining: throughput vs latency', 'Valid/ready handshakes'] },
        { title: 'Building blocks', topics: ['FSM coding styles', 'Synchronous & asynchronous FIFOs', 'Fixed-priority & round-robin arbiters', 'Memories & register files'] },
        { title: 'Clocks, resets & CDC', topics: ['Synchronous vs asynchronous reset', 'Reset synchronizers', 'Metastability & two-flop synchronizers', 'Handshake & gray-code techniques'] },
        { title: 'On-chip protocols', topics: ['AMBA APB', 'AMBA AHB-Lite', 'AXI4 & AXI4-Lite channels', 'Register-map design'] },
        { title: 'Lint, synthesis & timing awareness', topics: ['Lint rules & common violations', 'Logic synthesis & SDC basics', 'Reading timing & area reports', 'RTL fixes for timing closure'] },
        { title: 'Low-power RTL', topics: ['Clock gating', 'Operand isolation', 'Power-aware coding', 'Introduction to UPF'] }
      ],
      projects: ['APB-based UART with programmable baud rate', 'Parameterized asynchronous FIFO with gray-code pointers', 'Round-robin arbiter for a multi-master bus'],
      skills: ['Verilog', 'SystemVerilog', 'AMBA APB/AXI', 'CDC', 'Lint', 'SDC', 'Synthesis'],
      roles: ['RTL Design Engineer', 'Design Integration Engineer', 'SoC Design Engineer'],
      prerequisites: 'Digital electronics and basic Verilog (or the VLSI Foundations program).',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'design-verification',
      title: 'Design Verification with SystemVerilog & UVM',
      type: 'career',
      domains: ['frontend'],
      level: 'Intermediate',
      audience: ['students', 'professionals'],
      icon: 'verify',
      tagline: 'Build constrained-random, coverage-driven testbenches with SystemVerilog and UVM.',
      summary: 'Verification typically takes a large share of the effort on a chip project. This program takes you from SystemVerilog OOP to complete UVM environments with sequences, scoreboards, functional coverage and assertions.',
      outcomes: [
        'Use SystemVerilog OOP, randomization and constraints',
        'Architect layered testbenches: drivers, monitors and scoreboards',
        'Build reusable UVM agents, sequences and environments',
        'Write functional coverage and SystemVerilog Assertions (SVA)',
        'Debug failures efficiently with waveforms and logs'
      ],
      modules: [
        { title: 'Verification fundamentals', topics: ['Verification planning & test plans', 'Directed vs constrained-random', 'Coverage-driven verification', 'Self-checking testbenches'] },
        { title: 'SystemVerilog for verification', topics: ['Data types, arrays & queues', 'Classes, inheritance & polymorphism', 'Randomization & constraints', 'Interfaces, clocking blocks & modports'] },
        { title: 'Testbench architecture', topics: ['Transactions, generators & drivers', 'Monitors & scoreboards', 'Mailboxes, events & synchronization', 'A layered testbench in plain SV'] },
        { title: 'Functional coverage & assertions', topics: ['Covergroups, coverpoints & crosses', 'Coverage closure strategy', 'Immediate & concurrent assertions', 'Sequences, properties & bind'] },
        { title: 'UVM essentials', topics: ['Class hierarchy & phases', 'Factory & configuration database', 'TLM ports & analysis exports', 'Reporting & messaging'] },
        { title: 'Building UVM environments', topics: ['Agents, drivers, sequencers & monitors', 'Sequences & virtual sequences', 'Scoreboards & reference models', 'Register abstraction layer (RAL) intro'] },
        { title: 'Protocol verification lab', topics: ['APB & AXI4-Lite verification', 'Reset & error scenarios', 'Regressions & coverage reports', 'Debug strategies'] }
      ],
      projects: ['UVM environment for an APB slave with RAL', 'AXI4-Lite verification with scoreboard & coverage closure', 'SVA checker suite for a FIFO'],
      skills: ['SystemVerilog', 'UVM', 'SVA', 'Functional coverage', 'Constrained random', 'RAL'],
      roles: ['Design Verification Engineer', 'Verification IP Engineer'],
      prerequisites: 'Digital design fundamentals and Verilog. Basic OOP knowledge helps but is not required.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'physical-design',
      title: 'Physical Design: Netlist to GDSII',
      type: 'career',
      domains: ['backend'],
      level: 'Intermediate',
      audience: ['students', 'professionals'],
      icon: 'layout',
      tagline: 'Floorplan, place, build the clock tree, route and close timing — from netlist to sign-off-ready GDSII.',
      summary: 'Physical design turns a synthesized netlist into a manufacturable layout. Learn each step of the place-and-route flow, the reasoning behind it, and how to diagnose congestion, timing and DRC issues — with static timing analysis built in.',
      outcomes: [
        'Understand design inputs: Liberty, LEF/DEF, netlists and SDC',
        'Create floorplans and power plans for block-level designs',
        'Run placement, clock tree synthesis and routing — and read the reports',
        'Analyse and fix setup, hold, transition and capacitance violations',
        'Clean up DRC/LVS issues and prepare a design for sign-off'
      ],
      modules: [
        { title: 'Inputs & libraries', topics: ['Standard cells & Liberty timing models', 'LEF/DEF & technology files', 'Netlists & SDC constraints', 'Design import & sanity checks'] },
        { title: 'Floorplanning', topics: ['Die/core sizing & utilization', 'Macro placement guidelines', 'IO placement & blockages', 'Power planning: rings, straps & rails'] },
        { title: 'Placement', topics: ['Global & detailed placement', 'Congestion analysis', 'Timing-driven placement', 'Scan-chain reordering'] },
        { title: 'Clock tree synthesis', topics: ['Skew, latency & transition targets', 'Clock tree structures & buffering', 'Useful skew', 'Clock gating & multi-clock designs'] },
        { title: 'Routing', topics: ['Global & detailed routing', 'Crosstalk & signal integrity', 'Antenna effects & fixes', 'DRC-aware routing'] },
        { title: 'Static timing analysis', topics: ['Timing paths & arcs', 'Setup & hold analysis', 'OCV, derates & MCMM', 'ECO strategies for timing closure'] },
        { title: 'Sign-off', topics: ['Physical verification: DRC, LVS & ERC', 'IR drop & electromigration', 'Parasitic extraction', 'GDSII & tape-out checklist'] }
      ],
      projects: ['Floorplan & power plan for a macro-heavy block', 'Complete place-and-route of a processor block with timing closure', 'Timing ECO challenge: fix setup & hold violations'],
      skills: ['Floorplanning', 'Placement', 'CTS', 'Routing', 'STA', 'DRC/LVS', 'TCL'],
      roles: ['Physical Design Engineer', 'STA Engineer', 'Physical Verification Engineer'],
      prerequisites: 'Digital electronics and CMOS fundamentals. Basic Linux and TCL are helpful.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'dft',
      title: 'Design for Testability (DFT)',
      type: 'career',
      domains: ['dft'],
      level: 'Intermediate',
      audience: ['students', 'professionals'],
      icon: 'dft',
      tagline: 'Make chips testable: scan insertion, ATPG, test compression, BIST and boundary scan.',
      summary: 'Every manufactured chip must be tested for defects. Learn how DFT engineers add test structures to a design, generate high-coverage test patterns and debug test failures.',
      outcomes: [
        'Explain fault models and how manufacturing test works',
        'Insert scan chains and fix DFT rule violations',
        'Generate and analyse ATPG patterns for high fault coverage',
        'Apply test compression, memory BIST and logic BIST concepts',
        'Understand JTAG (IEEE 1149.1) and IJTAG (IEEE 1687) basics'
      ],
      modules: [
        { title: 'Test fundamentals', topics: ['Defects, yield & quality', 'Stuck-at, transition, path-delay & bridging faults', 'Controllability & observability', 'Test cost & test time'] },
        { title: 'Scan design', topics: ['Scan flip-flops & scan chains', 'Scan insertion flow', 'DFT design-rule checks', 'Clocks, resets & lock-up latches'] },
        { title: 'ATPG', topics: ['Combinational & sequential ATPG concepts', 'Stuck-at & at-speed patterns', 'Fault coverage vs test coverage', 'Pattern simulation & debug'] },
        { title: 'Test compression', topics: ['Why compression', 'Decompressor & compactor architecture', 'X-handling & masking', 'Compression-ratio trade-offs'] },
        { title: 'Built-in self-test', topics: ['Memory BIST & March algorithms', 'Memory repair concepts', 'Logic BIST basics', 'On-chip clock controllers (OCC)'] },
        { title: 'Boundary scan & test access', topics: ['IEEE 1149.1 JTAG & the TAP controller', 'BSDL', 'IEEE 1687 (IJTAG) overview', 'Silicon debug & diagnosis basics'] }
      ],
      projects: ['Scan insertion & DRC clean-up on a multi-clock design', 'ATPG for stuck-at and transition faults with coverage analysis', 'Memory BIST controller implementing March C−'],
      skills: ['Scan', 'ATPG', 'Fault models', 'Compression', 'MBIST', 'JTAG'],
      roles: ['DFT Engineer', 'ATPG / Test Engineer', 'Silicon Debug Engineer'],
      prerequisites: 'Digital design and basic Verilog.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'analog-layout',
      title: 'Analog Layout Design',
      type: 'career',
      domains: ['analog'],
      level: 'Beginner',
      audience: ['students', 'professionals'],
      icon: 'layers',
      tagline: 'Draw robust custom layouts for analog and mixed-signal blocks — matched, shielded and DRC/LVS-clean.',
      summary: 'Analog layout engineers translate circuit schematics into precise physical geometry. Learn CMOS process basics, layout techniques for matching and reliability, and the verification flow that makes a layout tape-out ready.',
      outcomes: [
        'Understand CMOS fabrication steps and layout layers',
        'Draw transistors, resistors and capacitors from first principles',
        'Apply matching techniques: common-centroid, interdigitation and dummies',
        'Handle latch-up, antenna, electromigration and ESD considerations',
        'Run DRC, LVS and parasitic extraction — and fix what they find'
      ],
      modules: [
        { title: 'Process & devices', topics: ['CMOS fabrication flow', 'Layers, masks & design rules', 'MOSFET, resistor & capacitor structures', 'FinFET layout basics'] },
        { title: 'Layout fundamentals', topics: ['Stick diagrams', 'Multi-finger transistor layout', 'Routing & via strategies', 'Guard rings & well taps'] },
        { title: 'Matching & symmetry', topics: ['Sources of mismatch', 'Common-centroid & interdigitation', 'Dummy devices', 'Symmetric routing for differential signals'] },
        { title: 'Reliability', topics: ['Latch-up prevention', 'Electromigration & current density', 'Antenna effects', 'ESD basics'] },
        { title: 'Block layouts', topics: ['Current mirrors & differential pairs', 'Operational amplifiers', 'Bandgap references', 'Comparators & bias circuits'] },
        { title: 'Verification & sign-off', topics: ['DRC, LVS & ERC', 'Parasitic extraction (PEX)', 'Floorplanning analog blocks', 'Layout review checklists'] }
      ],
      projects: ['Common-centroid current-mirror layout', 'Two-stage op-amp layout, DRC/LVS clean', 'Bandgap reference layout with post-layout checks'],
      skills: ['Custom layout', 'Matching', 'DRC/LVS', 'PEX', 'FinFET layout', 'EM & latch-up'],
      roles: ['Analog Layout Engineer', 'Custom Layout Engineer', 'Mask Design Engineer'],
      prerequisites: 'Basic electronics and semiconductor-device fundamentals.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'analog-design',
      title: 'Analog & Mixed-Signal IC Design',
      type: 'career',
      domains: ['analog'],
      level: 'Advanced',
      audience: ['students', 'professionals'],
      icon: 'analog',
      tagline: 'Design amplifiers, references and data-converter building blocks at transistor level — verified across PVT.',
      summary: 'From MOSFET models to complete analog blocks: learn to size transistors, analyse stability and noise, and verify your designs across process, voltage and temperature corners.',
      outcomes: [
        'Use small-signal models and the gm/Id methodology for sizing',
        'Design single-stage and two-stage op-amps with compensation',
        'Analyse noise, mismatch and stability',
        'Design current references, bandgaps and comparators',
        'Verify across PVT corners and with Monte Carlo analysis'
      ],
      modules: [
        { title: 'Device physics for designers', topics: ['MOSFET regions & short-channel effects', 'Small-signal models', 'gm/Id methodology', 'Process corners'] },
        { title: 'Amplifiers', topics: ['Single-stage topologies', 'Differential pairs & current mirrors', 'Cascodes & gain boosting', 'Two-stage op-amps'] },
        { title: 'Feedback & stability', topics: ['Feedback theory', 'Frequency response, poles & zeros', 'Phase margin & compensation', 'Common-mode feedback'] },
        { title: 'Noise & mismatch', topics: ['Thermal & flicker noise', 'Noise analysis of circuits', 'Mismatch & offset', 'Monte Carlo simulation'] },
        { title: 'References & comparators', topics: ['Current references', 'Bandgap voltage reference', 'Comparators & latches', 'LDO basics'] },
        { title: 'Data converters overview', topics: ['Sampling & quantization', 'DAC architectures', 'SAR & pipelined ADCs', 'SNR, ENOB, INL & DNL'] }
      ],
      projects: ['Two-stage Miller-compensated op-amp across PVT', 'Bandgap reference with temperature-coefficient analysis', 'Dynamic comparator for a SAR ADC'],
      skills: ['Transistor sizing', 'SPICE simulation', 'Stability', 'Noise analysis', 'PVT & Monte Carlo', 'Bandgap/LDO'],
      roles: ['Analog Design Engineer', 'Mixed-Signal Design Engineer', 'Characterization Engineer'],
      prerequisites: 'Analog electronics and network-theory fundamentals.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'fpga-design',
      title: 'FPGA Design & Prototyping',
      type: 'career',
      domains: ['fpga'],
      level: 'Beginner',
      audience: ['students', 'professionals'],
      icon: 'fpga',
      tagline: 'Design, simulate and run digital systems on real FPGA hardware — from LEDs to soft-core processors.',
      summary: 'FPGAs let you see your RTL run in hardware within minutes. Learn FPGA architecture, the synthesis–implementation–bitstream flow, timing constraints and on-chip debugging, then build interface-rich projects.',
      outcomes: [
        'Explain FPGA architecture: LUTs, flip-flops, block RAM, DSP slices and clocking',
        'Take designs through synthesis, implementation and bitstream generation',
        'Write timing constraints and close timing on an FPGA',
        'Interface with peripherals: UART, SPI, I²C and VGA',
        'Debug designs in hardware with integrated logic analysers'
      ],
      modules: [
        { title: 'FPGA architecture', topics: ['LUTs, slices & CLBs', 'Block RAM & DSP blocks', 'Clocking resources: PLLs & MMCMs', 'IO standards'] },
        { title: 'Design flow', topics: ['RTL coding for FPGAs', 'Synthesis & implementation', 'Bitstream & device programming', 'Utilization & timing reports'] },
        { title: 'Constraints & timing', topics: ['Clocks & generated clocks', 'IO constraints', 'False & multicycle paths', 'Timing-closure techniques'] },
        { title: 'Interfaces', topics: ['UART, SPI & I²C controllers', 'VGA/HDMI basics', 'Memory interfaces overview', 'Debouncing & synchronization'] },
        { title: 'Debug & verification', topics: ['Simulation-first workflow', 'Integrated logic analysers', 'Hardware–software co-debug', 'Common pitfalls'] },
        { title: 'Systems on FPGA', topics: ['Soft-core processors', 'Memory-mapped peripherals', 'High-level synthesis overview', 'Prototyping ASICs on FPGA'] }
      ],
      projects: ['UART-controlled LED & seven-segment system', 'VGA pattern generator', 'Soft-core processor system with a custom peripheral'],
      skills: ['FPGA architecture', 'Verilog', 'Timing constraints', 'UART/SPI/I²C', 'On-chip debug', 'Prototyping'],
      roles: ['FPGA Design Engineer', 'Prototyping Engineer', 'Embedded Hardware Engineer'],
      prerequisites: 'Digital electronics. Verilog basics recommended.',
      format: null, duration: null, nextBatch: null, fee: null
    },

    /* ------------------------------------------------------------------ MASTER CLASSES */
    {
      slug: 'sta-masterclass',
      title: 'Static Timing Analysis Master Class',
      type: 'masterclass',
      domains: ['backend'],
      level: 'Advanced',
      audience: ['professionals', 'students'],
      icon: 'clock',
      tagline: 'Timing sign-off done right: constraints, OCV, MCMM, crosstalk and ECOs.',
      summary: 'A focused deep-dive for engineers who read timing reports every day — or want to. Master the constraint set, the analysis models behind modern sign-off and practical ECO strategies.',
      outcomes: [
        'Write and debug complete SDC constraint sets',
        'Analyse setup, hold, recovery/removal and clock-gating checks',
        'Apply OCV, AOCV/POCV and derating correctly',
        'Account for crosstalk and signal-integrity effects',
        'Plan and implement timing ECOs'
      ],
      modules: [
        { title: 'Timing fundamentals revisited', topics: ['Timing arcs & delay models (NLDM, CCS)', 'Setup & hold equations', 'Clock latency, skew & uncertainty', 'Path groups'] },
        { title: 'Constraints (SDC)', topics: ['Clocks, generated & virtual clocks', 'Input & output delays', 'False paths, multicycle paths & exceptions', 'Clock groups & case analysis'] },
        { title: 'Advanced analysis', topics: ['OCV, AOCV & POCV', 'Clock reconvergence pessimism removal', 'MCMM sign-off', 'Latch timing & time borrowing'] },
        { title: 'Signal integrity', topics: ['Crosstalk delay & noise', 'Timing windows', 'SI-aware sign-off'] },
        { title: 'ECO & closure', topics: ['Fixing setup & hold', 'Sizing, buffering & useful skew', 'ECO flows', 'Sign-off checklists'] }
      ],
      projects: ['Constrain a multi-clock design from scratch', 'Timing-closure challenge with ECO implementation'],
      skills: ['SDC', 'STA', 'OCV/POCV', 'MCMM', 'Crosstalk', 'ECO'],
      roles: ['STA Engineer', 'Physical Design Engineer', 'Timing Sign-off Engineer'],
      prerequisites: 'Working knowledge of digital design; exposure to synthesis or physical design recommended.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'uvm-masterclass',
      title: 'Advanced UVM Master Class',
      type: 'masterclass',
      domains: ['frontend'],
      level: 'Advanced',
      audience: ['professionals'],
      icon: 'hierarchy',
      tagline: 'Beyond the basics: virtual sequences, RAL, callbacks and scalable, reusable UVM environments.',
      summary: 'For verification engineers who already write UVM and want to architect it. Covers the patterns that make environments reusable from block level to SoC level.',
      outcomes: [
        'Architect reusable, configurable UVM environments',
        'Use virtual sequences, sequence libraries and layering',
        'Integrate and customize the UVM register layer',
        'Use callbacks, factory overrides and objections correctly',
        'Scale verification from block level to SoC level'
      ],
      modules: [
        { title: 'UVM internals', topics: ['Phasing & objections in depth', 'Factory overrides', 'Configuration-database patterns', 'Reporting & verbosity control'] },
        { title: 'Advanced stimulus', topics: ['Virtual sequencers & sequences', 'Sequence arbitration & priority', 'Layered protocols', 'Response handling'] },
        { title: 'Register abstraction layer', topics: ['Register models & adapters', 'Explicit & implicit prediction', 'Built-in register sequences', 'Backdoor access'] },
        { title: 'Reuse & scalability', topics: ['Callbacks', 'Parameterized components', 'Block-to-SoC reuse', 'Coding guidelines & reviews'] },
        { title: 'Coverage & sign-off', topics: ['Coverage models from the verification plan', 'Regression management', 'Closure metrics & reporting'] }
      ],
      projects: ['Reusable multi-agent environment with virtual sequences', 'RAL integration with a predictor and built-in sequences'],
      skills: ['UVM', 'RAL', 'Virtual sequences', 'Callbacks', 'Coverage closure'],
      roles: ['Senior DV Engineer', 'Verification Lead', 'VIP Developer'],
      prerequisites: 'Hands-on SystemVerilog and basic UVM experience.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'low-power-upf',
      title: 'Low-Power Design with UPF',
      type: 'masterclass',
      domains: ['frontend', 'backend'],
      level: 'Advanced',
      audience: ['professionals'],
      icon: 'power',
      tagline: 'Power intent from RTL to sign-off: power domains, isolation, retention and level shifting with IEEE 1801 UPF.',
      summary: 'Power is a first-class design constraint for mobile, IoT and data-centre chips alike. Learn the techniques that cut dynamic and leakage power, and how to capture power intent in UPF consistently across the flow.',
      outcomes: [
        'Identify sources of dynamic and leakage power',
        'Apply clock gating, multi-Vt, power gating and DVFS',
        'Write UPF: power domains, supplies, isolation, retention and level shifters',
        'Verify power intent with power-aware simulation',
        'Understand how power intent is implemented in synthesis and place-and-route'
      ],
      modules: [
        { title: 'Power fundamentals', topics: ['Dynamic, short-circuit & leakage power', 'Power estimation', 'Activity factors', 'Power vs performance trade-offs'] },
        { title: 'Low-power techniques', topics: ['Clock gating', 'Multi-Vt & multi-VDD', 'Power gating', 'DVFS'] },
        { title: 'UPF (IEEE 1801)', topics: ['Power domains & supply sets', 'Isolation & level-shifter strategies', 'Retention strategies', 'Power state tables'] },
        { title: 'Power-aware verification', topics: ['Power-aware simulation', 'Corruption semantics', 'Common power bugs', 'Static power-intent checks'] },
        { title: 'Implementation', topics: ['UPF in synthesis', 'Power switches & always-on routing', 'Sign-off checks'] }
      ],
      projects: ['Write UPF for a multi-domain SoC subsystem', 'Power-aware simulation of a power-gated block'],
      skills: ['UPF', 'Power gating', 'Clock gating', 'Multi-Vt', 'Power-aware simulation'],
      roles: ['Low-Power Design Engineer', 'RTL Design Engineer', 'Physical Design Engineer'],
      prerequisites: 'RTL design or physical design experience.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'cdc-lint-masterclass',
      title: 'CDC, RDC & Lint Master Class',
      type: 'masterclass',
      domains: ['frontend'],
      level: 'Advanced',
      audience: ['professionals'],
      icon: 'cdc',
      tagline: 'Catch the bugs simulation misses: metastability, reconvergence, reset-domain crossings and RTL quality issues.',
      summary: 'Standard RTL simulation does not model metastability, so clock- and reset-domain crossing bugs can slip through to late stages. Learn the structural verification methods used to find them early.',
      outcomes: [
        'Explain metastability and synchronizer MTBF',
        'Choose the right synchronization scheme for each crossing',
        'Identify reconvergence, glitch and data-coherency issues',
        'Analyse reset-domain crossings',
        'Set up lint and structural checks and triage the results'
      ],
      modules: [
        { title: 'Metastability', topics: ['Timing violations across domains', 'MTBF calculation', 'Synchronizer design'] },
        { title: 'CDC schemes', topics: ['Multi-bit crossings & gray coding', 'Handshake & pulse synchronizers', 'Asynchronous FIFOs', 'Reconvergence & glitches'] },
        { title: 'Reset-domain crossings', topics: ['Reset architecture', 'Asynchronous assertion, synchronous de-assertion', 'RDC issues', 'Reset sequencing'] },
        { title: 'Lint', topics: ['RTL coding rules', 'Common lint violations', 'Waivers & methodology', 'Running checks in CI'] },
        { title: 'Structural verification flow', topics: ['Setting up constraints', 'Triaging violations', 'Sign-off criteria'] }
      ],
      projects: ['CDC-clean multi-clock design with documented waivers', 'Asynchronous FIFO design review'],
      skills: ['CDC', 'RDC', 'Lint', 'Metastability', 'Synchronizers'],
      roles: ['RTL Design Engineer', 'Design Integration Engineer', 'Design Verification Engineer'],
      prerequisites: 'RTL design experience.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'vlsi-scripting',
      title: 'Scripting for VLSI: Linux, TCL & Python',
      type: 'masterclass',
      domains: ['scripting'],
      level: 'Beginner',
      audience: ['students', 'professionals'],
      icon: 'terminal',
      tagline: 'Automate the repetitive parts of chip design: shell, TCL for EDA tools and Python for reports and regressions.',
      summary: 'Scripting shows up in almost every VLSI role — running flows, parsing reports, managing regressions. Become productive in the Linux shell, TCL and Python through VLSI-specific exercises.',
      outcomes: [
        'Navigate Linux and write shell scripts confidently',
        'Use grep, sed, awk and regular expressions to parse logs',
        'Write TCL procedures that drive EDA tool flows',
        'Use Python to parse reports and generate summaries',
        'Version-control your work with Git and automate it with Make'
      ],
      modules: [
        { title: 'Linux for engineers', topics: ['Filesystem, permissions & processes', 'Shell scripting (bash/csh)', 'Environment variables & modules', 'Job control'] },
        { title: 'Text processing', topics: ['Regular expressions', 'grep, sed & awk', 'Parsing timing & log reports', 'Everyday one-liners'] },
        { title: 'TCL', topics: ['Syntax, lists & dictionaries', 'Procedures & namespaces', 'File I/O', 'TCL inside EDA tool shells'] },
        { title: 'Python for VLSI', topics: ['Python fundamentals', 'Regex & file parsing', 'Generating CSV/Excel reports', 'Automating regressions'] },
        { title: 'Engineering workflow', topics: ['Git for hardware projects', 'Makefiles', 'Reproducible flows', 'Code-review practices'] }
      ],
      projects: ['Timing-report parser that summarizes the worst paths', 'Regression runner with a pass/fail summary'],
      skills: ['Linux', 'Bash', 'TCL', 'Python', 'Regex', 'Git', 'Make'],
      roles: ['Useful in every VLSI role', 'CAD / Flow Engineer'],
      prerequisites: 'None — beginner friendly.',
      format: null, duration: null, nextBatch: null, fee: null
    },

    /* ------------------------------------------------------------------ PROJECTS */
    {
      slug: 'axi-vip-project',
      title: 'AXI4 Verification IP Project',
      type: 'project',
      domains: ['frontend'],
      level: 'Advanced',
      audience: ['students', 'professionals'],
      icon: 'bus',
      tagline: 'Build a reusable UVM verification IP for AMBA AXI4 — portfolio-grade and interview-ready.',
      summary: 'A guided project in which you build a complete UVM VIP for AXI4: master and slave agents, protocol checkers, a scoreboard and coverage — work you can walk an interviewer through.',
      outcomes: [
        'Turn the AXI4 specification into a verification plan',
        'Build active/passive master and slave agents',
        'Model bursts, outstanding transactions and out-of-order responses',
        'Write SVA protocol checkers and coverage models',
        'Present your project with a clear README and results'
      ],
      modules: [
        { title: 'Spec to plan', topics: ['AXI4 channels & handshakes', 'Burst types & addressing', 'Verification plan & feature list'] },
        { title: 'Agents', topics: ['Master & slave drivers', 'Monitors & transaction modelling', 'Sequences for bursts & outstanding transfers'] },
        { title: 'Checking', topics: ['Scoreboard & memory model', 'SVA protocol assertions', 'Error & corner-case tests'] },
        { title: 'Closure & presentation', topics: ['Coverage closure', 'Regression', 'Documentation & demo'] }
      ],
      projects: ['Reusable AXI4 VIP (master & slave agents)', 'Verification plan & coverage report', 'Documented GitHub repository'],
      skills: ['AXI4', 'UVM', 'SVA', 'Coverage', 'Scoreboarding'],
      roles: ['Design Verification Engineer', 'Verification IP Engineer'],
      prerequisites: 'SystemVerilog and UVM basics (or the Design Verification program).',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'riscv-rtl-to-gdsii',
      title: 'RISC-V Core: RTL to GDSII',
      type: 'project',
      domains: ['frontend', 'backend'],
      level: 'Advanced',
      audience: ['students', 'professionals'],
      icon: 'chip',
      tagline: 'Design a pipelined RV32I processor, verify it and implement it through a full RTL-to-GDSII flow.',
      summary: 'A capstone for aspiring chip designers: design a 5-stage pipelined RISC-V core, verify it against the ISA, then take it through synthesis and physical design to a final layout.',
      outcomes: [
        'Implement the RV32I instruction set in a 5-stage pipeline',
        'Handle hazards with forwarding, stalling and flushing',
        'Verify with directed programs and ISA test suites',
        'Synthesize with timing constraints and analyse the results',
        'Take the core through floorplan, placement, CTS and routing'
      ],
      modules: [
        { title: 'ISA & micro-architecture', topics: ['RV32I instruction formats', 'Datapath & control design', '5-stage pipeline'] },
        { title: 'RTL implementation', topics: ['ALU, register file & immediate generation', 'Hazard detection & forwarding', 'Branch handling'] },
        { title: 'Verification', topics: ['Assembling test programs', 'Self-checking testbench', 'ISA test suites'] },
        { title: 'Synthesis & physical design', topics: ['Constraints & synthesis', 'Floorplan & placement', 'CTS, routing & sign-off checks'] }
      ],
      projects: ['Pipelined RV32I core RTL', 'Verification results', 'Final layout with timing reports'],
      skills: ['RISC-V', 'Computer architecture', 'Verilog', 'Synthesis', 'Physical design'],
      roles: ['RTL Design Engineer', 'CPU Design Engineer', 'Physical Design Engineer'],
      prerequisites: 'Strong Verilog and digital design; computer-architecture basics.',
      format: null, duration: null, nextBatch: null, fee: null
    },
    {
      slug: 'async-fifo-project',
      title: 'Asynchronous FIFO & CDC Project',
      type: 'project',
      domains: ['frontend'],
      level: 'Intermediate',
      audience: ['students'],
      icon: 'fifo',
      tagline: 'Design, verify and constrain a parameterized asynchronous FIFO — a classic interview topic, done properly.',
      summary: 'A compact project that packs many core skills into a single block: gray-code pointers, synchronizers, full/empty generation, verification and constraints.',
      outcomes: [
        'Design gray-code pointer logic and synchronizers',
        'Generate accurate full and empty flags',
        'Verify with a constrained-random testbench and assertions',
        'Write constraints for the clock-domain crossing'
      ],
      modules: [
        { title: 'Design', topics: ['FIFO depth calculation', 'Binary-to-gray conversion', 'Pointer synchronization', 'Full & empty logic'] },
        { title: 'Verification', topics: ['Testbench with independent clocks', 'Assertions for overflow & underflow', 'Corner cases'] },
        { title: 'Constraints & review', topics: ['CDC constraints', 'Lint & design review', 'Documentation'] }
      ],
      projects: ['Parameterized async FIFO RTL', 'Self-checking testbench with SVA', 'Design document'],
      skills: ['CDC', 'Gray code', 'Verilog', 'SVA', 'FIFO depth calculation'],
      roles: ['RTL Design Engineer', 'Design Verification Engineer'],
      prerequisites: 'Verilog and sequential-logic fundamentals.',
      format: null, duration: null, nextBatch: null, fee: null
    }
  ]
};
