# INKFIG-ARTWORK-FIT-076

Codex owns the frontend fix on fix/artwork-fit-076. Small near-square images could outgrow short desktop frames. Keep the image centered using the smaller of the two frame scale ratios. Preserve the two-pixel tolerance for enlarging squares and landscapes. Exhibition hover keeps the card lift and brightness effect without zooming the image.

Regression case: a 391 × 377 image in a 690 × 511 frame should occupy approximately 530 × 511. Verify all edges in exhibition galleries, leaderboard dialogs and regular artwork details while resizing. The existing server authorization, watermarks, video behavior and storage paths stay in place.

The release includes the previously uploaded gallery and category changes. Production migration 054 and both API origins were verified before the frontend release. No migration required for this fix.
