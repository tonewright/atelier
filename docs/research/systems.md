# How a choice becomes part of a system

A drawing can use the same gold for a heading, a focus ring and a highlighted value. If we give all three the same name, a later change to improve keyboard visibility may recolour the whole interface. A0 asks where these decisions belong and how we will know when they are ready to share.

## Name the purpose

[Adobe Spectrum](https://spectrum.adobe.com/page/design-tokens/) describes aliases that let a specific decision refer to a more general value. [GitHub Primer](https://primer.style/product/primitives/token-names/) separates raw values, functional names and component-specific names. Both approaches let a designer ask which uses should change together.

Consider three possible roles for a first experiment.

| Role in the drawing | What may change | What must remain true |
| --- | --- | --- |
| Active selection | Surface tint and weight | A second cue such as a persistent marker identifies the selected item. |
| Keyboard focus | Edge colour, outline and offset | A user can follow focus across a selected row and onto a bright image. |
| Decorative line | Opacity or presence | Removing it loses no instructions, state or grouping. |

Try changing the focus treatment alone. If a decorative line changes with it, the roles are coupled too early. If three components each need a different name for the same focus treatment, the system is getting too specific.

The [Design Tokens Community Group format](https://www.designtokens.org/tr/2025.10/format/) is a candidate for exchanging named values and references. It is a community specification. A1 should test an actual round trip, including units, aliases and an invalid reference, before committing to a storage format.

## Give different reading tasks different type

[IBM Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview) documents productive and expressive type sets. Its headline behaviour differs while many body and utility styles share values. This is a useful reason to separate the title of a work from the text used to edit it.

For Atelier, first try a serif title, a compact sans label and tabular digits where values change. Compare against a single-family control at the same size and spacing. Read a long asset name, a negative value, a unit and a warning at enlarged text size. Preserve the expressive treatment only where people can still find the important information.

## Separate interaction from expression

[React Aria](https://react-aria.adobe.com/) offers unstyled accessible behaviour. [React Spectrum](https://react-spectrum.adobe.com/) presents a coherent Adobe interface. The [source walkthrough](implementation.md) shows why keyboard behaviour, state and paint deserve separate review.

[Lumen's design rules](https://github.com/tonewright/lumen/blob/main/docs/LOOK.md) use gold for focus, choice or the primary action and give different meanings to angled and upright surfaces. Its [ownership guide](https://github.com/tonewright/lumen/blob/main/docs/BOUNDARIES.md) separates shared choices from product-specific content. Atelier can learn from those boundaries while testing a quieter, less panel-heavy composition.

A neutral input primitive is a candidate for reuse. A named character, a particular physics solver and the meaning of a project revision belong to the application. See [the boundary decision](../decisions/001-boundary.md).

## Require evidence for each promise

The [GOV.UK Design System](https://design-system.service.gov.uk/community/contribution-criteria/) distinguishes the case for adding something from the evidence that it is ready to publish. [Carbon's checklist](https://www.carbondesignsystem.com/getting-started/contributing/component-checklist) extends review to component states, automated checks and manual assistive technology testing. These are complementary questions. An accessible component can be unnecessary. A widely needed one can still be unusable.

| Stage | What to bring | What would stop promotion |
| --- | --- | --- |
| Observation | A real task, an existing alternative and its shortcoming | The proposal is only a new name for an existing pattern. |
| Study | A reproducible example, another approach and a failure case | A screenshot hides the interaction being claimed. |
| Candidate | An input contract, states, content rules and host examples | The host must override private styles or special-case one product. |
| Supported | Documented behaviour, compatibility policy, migration path, ownership and test evidence | Keyboard or assistive technology failures, missing recovery, or incompatible consumer needs remain unresolved. |

These stages are proposed criteria. A study confers no compatibility guarantee.

## Accessibility has observable outcomes

Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA as the proposed web baseline. Assess the composed task as well as each control. This table is a starting point for the evaluation plan, not a conformance claim.

| Scenario | Relevant guidance | Test in the editor |
| --- | --- | --- |
| Thin handles over bright artwork | [Non-text contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast) | Measure the information needed to identify the control against adjacent colours. Try black, white and patterned content. |
| Scrubbing a timeline | [Dragging movements](https://www.w3.org/TR/WCAG22/#dragging-movements) | Reach an exact frame using a pointer without dragging. Test keyboard operation separately. |
| Small icon actions | [Target size](https://www.w3.org/TR/WCAG22/#target-size-minimum) | Check the hit area against the 24 CSS pixel minimum on each axis or document the applicable exception. |
| Floating controls and drawers | [Focus not obscured](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) | Tab in both directions. Aim to keep the whole focus indicator visible even when the drawer opens. |
| Adjustable numbers | [ARIA slider guidance](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | Verify name, range, value, units and key commands. Test touch assistive technology on supported devices. |

When an accessibility issue conflicts with visual character, change the design. Keep a record of the failed case alongside the fix.
