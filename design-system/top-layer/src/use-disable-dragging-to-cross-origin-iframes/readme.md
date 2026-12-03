The Pragmatic drag and drop utilities `disableDraggingToCrossOriginIFramesFor*` live here, behind
the `useDisableDraggingToCrossOriginIFrames` hook. Layers are the only usage of the fix. This way we
can evolve the fix as needed before graduating it to `@atlaskit/pragmatic-drag-and-drop`.

Keep one copy of these files. They hold module-level state (the registration counts and the iframe
registry), so two copies would not see each other.
