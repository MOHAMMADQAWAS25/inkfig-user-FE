# Exhibition artwork watermark

The session user requested a subtle white InkFig logo at the physical bottom-left
of opened artwork that belongs to at least one exhibition. The dedicated artwork
page and shared artwork popup pass existing exhibition membership to the media
frame. The frame uses the existing SVG as a white mask with partial opacity and
a small contrast shadow. Video controls have clearance below the mark.

The overlay is decorative and ignores pointer events. It appears after a still
image loads, or on an available video poster. Gallery cards and the separate
original-image lightbox use their existing rendering. No migration required.

Frontend branch: `feature/exhibition-watermark`, based on `2e805ff`. All three
repositories were synchronized before implementation. Publication to main
triggers the normal frontend deployment workflow.
