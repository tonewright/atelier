# Founding principles

An artist is trying to decide whether a fold settles too slowly. They zoom in, move to the frame where it catches and lower a value. A beautiful interface can still ruin that decision by moving the camera, hiding the previous value or showing a stale result.

**The artist should be able to look away from the controls and still understand the edit.**

When adapting an existing workspace, [compare each view](docs/decisions/003-visual-baseline.md) with its approved reference. Preserve the subject, the light around it, the deliberate gaps and the control positions together. Use [the foundations](docs/foundations.md) to reproduce them. Evaluate an improvement on the same material before adopting it.

## What should feel familiar

An artist should recognise the work before reading the application name. The left side answers “where am I?” The right answers “what can I change?” The middle shows the consequence. Time gets space along the bottom when the work moves. Keep these landmarks recognisable across tasks, even as the scale of the subject changes.

Use an expressive gesture once, where it earns attention. In an overview that might be the sweep of the name beside a full silhouette. When tuning motion, the line through the joints takes priority and the surrounding orbit recedes. During comparison the orbit disappears so the eye can travel directly between two versions. These are deliberate differences within one composition.

## 1. Keep the work in sight

Reserve the clearest area for the object being changed. Start with room to see its silhouette. When someone deliberately frames a detail, treat the framing as their choice.

In a narrow window, move secondary controls into a reachable panel before covering the point being edited. Offer a clean view with a visible way back. Restore the previous focus when the tools return.

**Failure signal.** Someone has to rotate the model again just to find out what a slider did.

## 2. Let type carry the hierarchy

Use a distinctive display face for the name of the work and occasional large readings. Give controls a quiet, highly legible face. Keep units close to their numbers. Align changing digits so that a small change is easy to spot.

Newsreader carries names and prominent readings. IBM Plex Sans carries controls and supporting text. Preserve the distinction between an italic name and upright numbers. A long translated title may wrap or yield space. The selected part, control label, sign and unit must stay legible. Test substitute fonts and scripts before treating type as identity.

**Failure signal.** A title wins the first glance every time the artist checks a value.

## 3. Give precision more than one route

A drag is useful for finding the neighbourhood of a value. A step, a typed number or a single click should finish the job. Keep the label, bounds, unit and result consistent across input methods. Show the previous value while an edit is pending.

Make the states of an edit perceptible. An artist needs to know whether the application is previewing, waiting, committed or unable to apply a change. Offer a way to cancel. Let one deliberate gesture have one place in history.

**Failure signal.** A trackpad user has to land on one pixel, or Undo walks through intermediate samples.

## 4. Reveal depth without moving the landmarks

Keep the place for choosing work, the current selection and the route back stable. Change the nearby tools when the task changes. Put the response curve beside the motion controls. Let a texture channel replace that curve during material inspection.

A large collection needs search, a path to the selected item and a way to see hidden results. An expert should be able to rediscover a shortcut from the same labelled control a beginner uses.

**Failure signal.** Filtering the list makes it impossible to tell which part the inspector will change.

## 5. Spend contrast deliberately

Begin with a cool, near-black ground. Give the work the widest range of colour. Use a restrained warm accent to identify the active choice. A quiet crease, arc or hairline can explain an axis or grouping. Remove it when it competes with the work.

Separate ornament, selection and keyboard focus by shape and meaning. An amber object must remain editable. A focus ring needs a clear edge against both light and dark imagery. Provide a solid surface when transparency would hide text. Remove motion that merely repeats information.

**Failure signal.** A decorative mark looks clickable, or an active handle disappears over a bright texture.

## When principles compete

Treat access, recovery and the approved appearance as simultaneous requirements. If they conflict, isolate the problem state, compare an alternative and record the cost before changing the reference. A persistent error message may take canvas space. A visible numeric input may interrupt a sparse layout. Both earn their place if they prevent a costly mistake.

| Situation | First choice | Cost to examine |
| --- | --- | --- |
| Artist switches tools after zooming | Retain camera and selection. Offer an explicit framing action. | A new tool may need a different view. |
| Artist inspects a characteristic too small to see | Offer a linked detail view or explicit focus with a way back. | Two views compete for space. |
| Artist compares revisions | Name the reference and the editable side. Link the camera by default for the same object. | Independent inspection must still be possible. |
| A collection grows from eight items to hundreds | Add search and an accessible path to the selected item. | The extra navigation can crowd a small project. |
| An expensive preview falls behind | Keep the last confirmed picture labelled until the current result arrives. | A delayed image needs a clear explanation. |

## Review the whole edit

Start with the unmodified reference. Name the detail the artist is judging. Change one thing, interrupt it, return to the same detail and compare both versions. If the artist has to reconstruct the camera, guess which value survived or hunt for the affected object, the proposed interaction needs another pass.

For visual changes, inspect every chapter at the reference size before reviewing the new state. Keep the existing views intact while exploring a different layout, script or display size. Check every use of a shared role when it changes.

The [workspace evidence](docs/research/workspaces.md) informs these choices. The [evaluation plan](docs/evaluation.md) describes what would change them.
