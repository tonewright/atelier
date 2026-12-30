# Changelog

## 0.1.0-rc.1

First release candidate for browser editors. Use the [package guide](package/README.md) for installation and the [showcase](showcase/index.html) for working examples.

- Import visual roles, fonts and control styles separately. The JavaScript entry points have TypeScript declarations and no runtime dependencies.
- Compose actions, switches, tooltips, precision edits, collections, colour controls, inspector surfaces, timelines and comparisons. Existing widgets can group previews with `precisionGesture`.
- Supply messages, localized numeric entry and document history from the host. Exercise keyboard recovery and right-to-left layouts in the showcase.

### Moving from the local preview

Keep the same documented imports. Bind collections to an empty element. Styles now attach only during the binding’s lifetime. Remove selectors targeting generated filter, list and result classes. The host can keep its own container class. Escape in a clean inline number field now reaches the surrounding surface. During an edit the first Escape restores the saved value.

### Limits

This is an evaluation build. Review the [compatibility policy and rollback steps](docs/releases.md). Screen reader listening tests, physical pen and touch input, native input methods and language review remain open. The bundled fonts cover Latin text. System fallback affects other scripts. See [accessibility](docs/studies/accessibility.md) and [localization](docs/studies/localization.md) for the tested workflows.
