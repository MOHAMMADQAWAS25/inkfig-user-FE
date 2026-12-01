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


## 2026-12-01 artwork card follow-up

All 15 production derivative sizes matched the original files. Signed API media now supplies the original dimensions for card placement while omitting unsigned source variants. The frontend removes exhibition-name hover overlays from browsing cards. Existing details and voting remain available.


### Verified deployment

- Main source `aea1abc` deployed through the API-only change set `inkfig-release-aea1abc-api`. CloudFormation completed and the production health check succeeded.
- Frontend source `e51a145` was pushed and deployed as `5baac2da-1cba-4321-923c-81657dde9e1d`. Another Worker deployment `99fd7c3e-7c1c-4e96-9170-3cad0679769b` superseded that version. The public bundle and live browser both confirmed the card overlay remains absent.
- Both GitHub deployment workflows failed before their build steps and the release used direct AWS and Cloudflare deployment.
- Verified four signed home-feed items include dimensions and signed-only media. In the browser an 842 × 474 image displayed at about 246 × 138, with its type tag and no exhibition-name badge on hover.
- Verified the two past exhibitions still open their signed artwork in the popup.
