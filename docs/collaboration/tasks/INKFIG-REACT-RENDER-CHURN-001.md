# InkFig React render audit

2026-12-09. Baseline main 29ceffd. The public production site served
`index-D7KRr68e.js` during the read-only visit. The local replay used the same
route patterns, sample artwork, an upcoming exhibition and a signed-in fixture.

## Findings and fixes

| Surface | Trigger and cause | Local before and after |
| --- | --- | --- |
| Exhibition artwork gallery | Opening or closing a same-URL popup changed the gallery cards' shared `onOpen` prop. The callback depended on whether the popup was open and on the current history state. | `useExhibitionArtworkNavigation.ts` keeps the callback stable while using the latest history state. On the 12-card fixture, opening or closing the popup went from 12 existing card renders to zero. The popup still updates as it loads. |
| Upcoming exhibition countdowns | Each countdown ran an interval while out of view or in a hidden tab. The one-second state change belonged to the countdown. | `ExhibitionCountdown.tsx` measures from the deadline and runs only when the countdown is visible. The sampled hidden-tab window went from two countdown renders to zero. Both visible time updates and updating to the correct remaining time on return were verified. |
| Home and artwork recommendation feeds | `Feed.tsx` polled scroll on every animation frame. It did this even when the page was stationary. | A passive scroll listener schedules at most one measurement per frame while moving. The same idle samples went from 18 frame callbacks to zero on Home and 16 to zero on Artwork. Scroll replays still update the visible range and preserve focus and scroll restoration. |
| Shared sidebar | Search input, upload-title and admin filter state changes rendered the unchanged sidebar as part of the parent render. | `AppSidebar.tsx` is memoized across parent-only updates. The measured Home and Upload actions each went from one sidebar render to zero. Admin user search went from three to zero. Sidebar context and state still update it when needed. |

## Scope and method

Production checks opened Home, Exhibitions and a live gallery and opened an artwork.
The local route sweep covered Home, artwork, both profile routes, regular and
exhibition upload, exhibitions list, upcoming and started exhibition details,
leaderboard, submissions, review, notifications, settings, admin users, admin
reports, login, signup, email verification and password reset. It sampled idle
windows and selected interactions. No additional continuous render loop appeared
in the other sampled idle windows.

Used Chromium and the React renderer commit hook. Component counts exclude fibers
React reused. Browser animation callbacks are reported separately from React
renders. Some Router links still render on same-URL history changes, and the popup
renders when its data or media loads. Strict Mode remains enabled. Measurements
use one browser and scripted fixtures. React DevTools extension flame charts and
private live account activity were outside this run.

The frontend fixes are for local review on `fix/react-render-churn`.
