# Changelog

## 0.1.0-rc.7

The React adapter adds [`AngleDial`](react/README.md) for whole-degree rotation by pointer, keyboard or numeric entry.
Install both 0.1.0-rc.7 archives together. Existing decimal fields keep their form submission behaviour.
Supply `accept` to handle Enter locally without submitting the surrounding form.

## 0.1.0-rc.6

The browser package adds four opt-in [themes](docs/foundations.md#workspace-preferences).
The React adapter adds [theme choices and a side dialog](react/README.md#themes-and-settings).
Install both 0.1.0-rc.6 archives to use the theme picker. Existing editors keep their original colours until they set `data-at-theme` on the document element.

## 0.1.0-rc.5

Collections can display artwork by item ID, switch between lists and grids and skip disabled entries during keyboard navigation. Existing text lists keep their default layout.

The React adapter adds [picture choices and focus targets](react/README.md#picture-choices-and-focus). Editors can preview a choice before committing it and move focus from search to a matching control.

## 0.1.0-rc.4

Text buttons and pickers in compact playback now include 8 px of padding on each side. Allow for this space when sizing a custom toolbar. In a workbench, picker lists use the same surface as command menus and respect the solid panel setting.

## 0.1.0-rc.3

The [React toolbar](react/README.md#compact-playback) has an opt-in transport variant. A compact frame track shows elapsed progress or a sampled curve. It keeps the native range input for keyboard and pointer seeking. The host supplies the frame, playback commands and layout.

Use `.at-command-list` to stack actions in a popover with consistent spacing.

Install both archives together. Existing toolbars and browser imports need no changes.

## 0.1.0-rc.2

The [React 19 adapter](react/README.md) is available as a separate archive. It includes controlled inputs, a colour picker, collection panels, menus and a frame track. It uses React Aria Components for input behaviour and Lucide for icons.

Browser consumers can update the archive and keep their current imports. The browser package has no new runtime dependencies or API changes. React editors should install both archives and import the adapter stylesheet once. It sets document defaults, including form styles and scrolling. Check other surfaces in the same document before upgrading.

## 0.1.0-rc.1

First release candidate for browser editors. Use the [package guide](package/README.md) for installation and the [showcase](showcase/index.html) for working examples.

- Import visual roles, fonts and control styles separately. The JavaScript entry points have TypeScript declarations and no runtime dependencies.
- Compose actions, switches, tooltips, precision edits, collections, colour controls, inspector surfaces, timelines and comparisons. Existing widgets can group previews with `precisionGesture`.
- Supply messages, localized numeric entry and document history from the host. Exercise keyboard recovery and right-to-left layouts in the showcase.

### Moving from the local preview

Keep the same documented imports. Bind collections to an empty element. Styles now attach only during the binding’s lifetime. Remove selectors targeting generated filter, list and result classes. The host can keep its own container class. Escape in a clean inline number field now reaches the surrounding surface. During an edit the first Escape restores the saved value.

### Limits

This is an evaluation build. Review the [compatibility policy and rollback steps](docs/releases.md). Screen reader listening tests, physical pen and touch input, native input methods and language review remain open. The bundled fonts cover Latin text. System fallback affects other scripts. See [accessibility](docs/studies/accessibility.md) and [localization](docs/studies/localization.md) for the tested workflows.
