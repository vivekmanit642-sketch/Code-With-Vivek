# Code Audit Report

## Scope and verification method

- Implementation rerun: **2026-12-12**. Chapter 01 now uses a reusable five-slide experiment flow: Mission Introduction, Arrange Algorithm, Build Flowchart, Arrange Complete Code, and Simulation Quiz.
- The vertical slide flow includes Previous/Next slide controls, a desktop vertical sidebar, horizontal mobile slide-step navigation, and touch swipe-up/down navigation.
- Whitespace-only and null-style source entries are filtered from Easy, Medium, and Hard arrangement fragments. Blank lines remain in canonical source reconstruction but are never generated as playable blocks.
- Desktop and mobile responsive layout styles preserve the existing Dark Navy Blue theme, two-column code workspace, internal code scrolling, Hint, Restart, difficulty, mistake, XP, and footer features.
- Audit rerun: **2026-12-11**. The source catalog and shared game engine already contained the corrections described below; this audit required no additional source-code changes. The per-experiment correction notes describe the verified project state, not edits made during this rerun.
- The current project contains **Chapter 01 — Programming Basics only**, with Experiments 001–010 in C, C++, Python, and Java (40 language/experiment combinations). Chapters 02–15 and their experiments are not present in the repository and therefore could not be audited.
- Complete source is generated from the experiment catalog in `src/programs.ts`. Arrangement blocks at Easy, Medium, and Hard, the completed-code view, syntax-highlighted preview, and Simulation Quiz reference display all use that generated source.
- Exact source reconstruction was independently checked for every language/experiment/difficulty combination: **120/120 passed**.
- GCC, G++, and Python 3.11 were available. All C and C++ programs compiled with warnings treated as errors, and all C, C++, and Python programs ran with catalog inputs; actual output matched expected output: **30/30 passed**. C++ was linked statically to run in the available MinGW environment.
- `javac` and `java` were not available. Java programs and their arrangement reconstruction were reviewed, but Java compilation and output are **unverified**.
- Browser verification arranged C Experiment 010 at all three difficulty levels and confirmed the completed source includes its closing brace. Hint, Restart, and Next remained visible. The code workspace was checked at 1920, 1366, 768, 390, and 360 CSS-pixel viewport widths; no horizontal page overflow was observed.
- Chapter 01 has no conditional or loop experiments, so those flowchart forms could not be tested.

## Per-experiment results

Status abbreviations: **Complete** = standalone source is present; **Exact** = arrangement fragments reconstruct it exactly at Easy/Medium/Hard; **Pass** = compiled/executed (or interpreted) with expected output; **Unverified** = Java toolchain unavailable. Algorithms, semantic flowchart node shapes/order, and quiz inputs/outputs/reference code were checked against each program.

| Language | Experiment | Complete source | Arrangement | Compile / output | Algorithm | Flowchart | Simulation Quiz | Corrections / remaining issues |
|---|---:|---|---|---|---|---|---|---|
| C | 001 — Hello World | Complete | Exact | Pass | Consistent | Consistent | Consistent | Generated standalone source and all arrangement levels; none remaining for this experiment. |
| C | 002 — Print Personal Details | Complete | Exact | Pass | Consistent | Consistent | Consistent | Generated standalone source and newline-separated output fixture; none remaining for this experiment. |
| C | 003 — Read and Print Name | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete input/output program and generated arrangement levels; none remaining for this experiment. |
| C | 004 — Read an Integer | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete input/output program and generated arrangement levels; none remaining for this experiment. |
| C | 005 — Addition of Two Numbers | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program and generated arrangement levels; none remaining for this experiment. |
| C | 006 — Subtraction | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program; aligned algorithm/flowchart labels with the remaining-balance calculation. |
| C | 007 — Multiplication | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program and generated arrangement levels; none remaining for this experiment. |
| C | 008 — Division | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete integer-division program and generated arrangement levels; none remaining for this experiment. |
| C | 009 — Remainder | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete modulo program and generated arrangement levels; none remaining for this experiment. |
| C | 010 — Basic Arithmetic Operations | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete five-operation program; output fixture verified. |
| C++ | 001 — Hello World | Complete | Exact | Pass | Consistent | Consistent | Consistent | Generated standalone source and all arrangement levels; none remaining for this experiment. |
| C++ | 002 — Print Personal Details | Complete | Exact | Pass | Consistent | Consistent | Consistent | Generated standalone source and newline-separated output fixture; none remaining for this experiment. |
| C++ | 003 — Read and Print Name | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete input/output program, including the string header; none remaining for this experiment. |
| C++ | 004 — Read an Integer | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete input/output program and generated arrangement levels; none remaining for this experiment. |
| C++ | 005 — Addition of Two Numbers | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program and generated arrangement levels; none remaining for this experiment. |
| C++ | 006 — Subtraction | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program; aligned algorithm/flowchart labels with the remaining-balance calculation. |
| C++ | 007 — Multiplication | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program and generated arrangement levels; none remaining for this experiment. |
| C++ | 008 — Division | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete integer-division program and generated arrangement levels; none remaining for this experiment. |
| C++ | 009 — Remainder | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete modulo program and generated arrangement levels; none remaining for this experiment. |
| C++ | 010 — Basic Arithmetic Operations | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete five-operation program; output fixture verified. |
| Python | 001 — Hello World | Complete | Exact | Pass | Consistent | Consistent | Consistent | Generated standalone source and all arrangement levels; none remaining for this experiment. |
| Python | 002 — Print Personal Details | Complete | Exact | Pass | Consistent | Consistent | Consistent | Generated standalone source and newline-separated output fixture; none remaining for this experiment. |
| Python | 003 — Read and Print Name | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete input/output program and generated arrangement levels; none remaining for this experiment. |
| Python | 004 — Read an Integer | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete input/output program and generated arrangement levels; none remaining for this experiment. |
| Python | 005 — Addition of Two Numbers | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program and generated arrangement levels; none remaining for this experiment. |
| Python | 006 — Subtraction | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program; aligned algorithm/flowchart labels with the remaining-balance calculation. |
| Python | 007 — Multiplication | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete arithmetic program and generated arrangement levels; none remaining for this experiment. |
| Python | 008 — Division | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete integer-division program and generated arrangement levels; none remaining for this experiment. |
| Python | 009 — Remainder | Complete | Exact | Pass | Consistent | Consistent | Consistent | Added complete modulo program and generated arrangement levels; none remaining for this experiment. |
| Python | 010 — Basic Arithmetic Operations | Complete | Exact | Pass | Consistent | Consistent | Consistent | Aligned output to the shared space-separated fixture; execution verified. |
| Java | 001 — Hello World | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Generated standalone class and entry point; compile/output remain unverified without `javac`/`java`. |
| Java | 002 — Print Personal Details | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Generated standalone class and entry point; compile/output remain unverified without `javac`/`java`. |
| Java | 003 — Read and Print Name | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete Scanner-based program; compile/output remain unverified without `javac`/`java`. |
| Java | 004 — Read an Integer | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete Scanner-based program; compile/output remain unverified without `javac`/`java`. |
| Java | 005 — Addition of Two Numbers | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete arithmetic program; compile/output remain unverified without `javac`/`java`. |
| Java | 006 — Subtraction | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete arithmetic program; compile/output remain unverified without `javac`/`java`. |
| Java | 007 — Multiplication | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete arithmetic program; compile/output remain unverified without `javac`/`java`. |
| Java | 008 — Division | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete integer-division program; compile/output remain unverified without `javac`/`java`. |
| Java | 009 — Remainder | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Added complete modulo program; compile/output remain unverified without `javac`/`java`. |
| Java | 010 — Basic Arithmetic Operations | Complete | Exact | Unverified | Consistent | Consistent | Consistent | Aligned output to the shared space-separated fixture; compile/output remain unverified without `javac`/`java`. |

## Remaining project-wide items

- Install/configure a Java runtime and compiler, then rerun the ten Java compile/output checks.
- Add Chapters 02–15 and their experiments before they can be audited. The current repository does not contain those datasets; no results are claimed for them.
- Add conditional and loop experiments before those flowchart structures can be verified.
