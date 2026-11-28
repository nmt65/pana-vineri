# Redesign plan — Până vineri

## Goal

Rebuild the visual layer around the actual classroom task: make a choice, see its cost over twelve days, and distinguish protected necessities from flexible money. The simulator remains the primary action; the page is not a marketing shell.

## Direction

**Calendar desk.** A daylight blue working surface with white paper-like panels, ultramarine navigation and data, slate text, and a warm orange only for the next consequential action. The signature is a readable twelve-day calendar/timeline: decision days are visible, while the protected-needs allocation persists as a separate blue band.

### Tokens

- Sky field: `#eaf2fb`
- Ink: `#17233c`
- Ultramarine: `#2349b8`
- Warm action: `#ee6b32`
- White surface: `#ffffff`
- Muted slate: `#64708a`

The body uses the local DM Sans family already bundled with the project: its broad, highly legible numerals and Romanian character support make it the appropriate classroom workhorse. A larger, weighty version—not a separate decorative display face—handles headings.

## Information order

1. First view: the simulated deadline, the split 270-leu budget, and “Începe simularea”.
2. The calendar makes the three coming decision days tangible before the student starts.
3. The budget laboratory remains a genuine secondary tool, visibly independent from the simulation.
4. In-game screens foreground day, remaining flexible money, pending cost, and confirmation.
5. Results retain comparisons, reflection, anonymous export, and shared-device reset.

## Non-negotiable behavior

No financial calculation, route, stored-state schema, privacy rule, keyboard workflow, reduced-motion behavior, or native dialog behavior changes. The video stays optional and lazily loaded. The design uses ordinary navigation, buttons, inputs, and dialogs because this is an operating interface.

## Completion checks

Verify the model and browser flows, keyboard/focus and reduced-motion paths, plus rendered desktop (1440/1024) and mobile (768/390/320) layouts. Any unavailable visual gate is reported rather than worked around.
