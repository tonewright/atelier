# 001. An independent design system

**Standing** A0 direction, 30 December 2026.

## Context

A creative editor has to hold a delicate composition around a changing image. Tonewright's existing [Lumen](https://github.com/tonewright/lumen) controls already solve many interaction problems. A new visual language could force unrelated applications to accept new defaults or lead to two copies of every input bug fix.

## Decision

Develop Atelier in its own public repository, with its own design brief and review criteria. Start with original material and a clean history. Lumen remains independently usable. Existing applications keep their current dependencies until they choose to adopt a reviewed change.

| Layer | Responsibility | Example |
| --- | --- | --- |
| Underlying platform or accessible primitive | Input semantics and basic device interaction | A range input reports its current value. |
| Atelier | Visual roles, composition, discoverability, focus treatment and reusable interaction conventions | A labelled value presents the original, preview and unit together. |
| Host application | Document identity, selection, domain constraints, validation, undo, persistence and rendering | A model editor chooses valid joint limits and accepts a preview revision. |

If two applications need the same behaviour, compare their contracts first. Prefer an existing, tested primitive when it fits. Extract shared code only when both consumers can adopt and verify it. A0 creates no common runtime dependency.

## Alternatives considered

- **A Lumen theme** would be inexpensive for a palette change. It would also ask one system to carry conflicting assumptions about density, typography and how much of a panel should be visible.
- **A permanent fork** would provide an immediate catalogue. Each accessibility repair and browser fix would then require a decision about two implementations.
- **A new low-level toolkit** gives maximum control at the cost of rebuilding keyboard, pointer, internationalisation and assistive technology behaviour before testing the visual idea.

## Consequences

Independent documentation and testing cost time. The first proposed feature must therefore demonstrate a problem that the current composition cannot solve well. A consumer that only needs the existing controls can stay on Lumen.

Revisit if the differences reduce to styling after two real workflows, or if both systems are maintaining the same behavioural code. See [implementation studies](../research/implementation.md) and [review criteria](../research/systems.md).
