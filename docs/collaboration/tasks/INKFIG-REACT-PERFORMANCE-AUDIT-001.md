# InkFig React performance audit

Date 2026-12-09. Baseline frontend revision `6950d32`. Tested in isolated Chromium against Vite development and production builds. Account, WebSocket and API responses used fixtures. No production records were changed.

## Confirmed findings

| Where | Reproduction and trigger | Fix and measured result |
| --- | --- | --- |
| Signed-in navigation, `AppSidebar.tsx` and `AppRouter.tsx` | Open Home, go to Exhibitions, and return Home. The pathname changes the route key, which unmounts the page and restarts the sidebar's socket effect. Each new socket also reloads the live toast baseline. | `AppProviders.tsx` now mounts `LiveNotifications.tsx` for the authenticated user. The same production-build sequence went from three ticket requests, three socket opens and three recent-notification reads to one of each. |
| Find users, `AppSidebar.tsx` | Type `moon`, wait for results, then add a trailing space. Both raw input and trimmed input were effect dependencies. The raw input change cleared results and ran the same request again. | The effect depends on the normalized query and panel state. The two inputs produced one search request, down from two. |
| Own artwork details, `ArtworkPage.tsx` | Open an artwork owned by the signed-in user. The creator query fetched the same profile already used by the header. Its result supplies a Follow button that owners do not see. | The creator query runs for other artists. The desktop owner page now fetches the profile once, down from twice. |
| Signed-in mobile Home, profile and artwork, `MobileNavigation.tsx` and `profileApi.ts` | The bottom navigation and page content independently request the signed-in user's profile on mount. Both responses may update the UI. | Concurrent own-profile requests share one in-flight response. Each completed request is released. Other users' profile requests keep their existing behavior. |
| Restricted profile and edit links, `ProfilePage.tsx` | Open a profile route as a signed-in account without `profile.read_own`. The router redirects to Home, yet profile and gallery effects start first. The edit deep link could also start fetching artwork before redirecting. | The same permission check gates profile, gallery, types, and edit requests. The redirect remains, and browser replay plus a regression test confirmed that protected gallery and edit requests no longer start. |

## Development requests and rendering

React Strict Mode is enabled at the application root in `src/main.tsx`. Cold development loads replayed effects and produced two exhibition list requests per period. The production guest exhibition trace showed one request per period. The socket ticket also went from two requests to one on a cold signed-in development load. The app now skips connection work when its effect has already been cleaned up. Strict Mode remains enabled. [React Strict Mode documentation](https://react.dev/reference/react/StrictMode)

On a cold signed-in production load, the initial socket connection can still trigger a synchronization read for unread counts, reports, and exhibitions after the initial page fetch. That reconciliation covers updates during connection setup. It no longer repeats when a user merely changes pages. A real disconnection still triggers a reconnect.

React DevTools Profiler extension recordings were unavailable in the isolated browser. The same scripted Find users interaction recorded 16 root commits before and 13 after using the React renderer hook. These are whole-root counts for that replay. Component render durations were outside this measurement. [React Profiler documentation](https://react.dev/reference/react/Profiler)

## Route and interaction coverage

The route matrix covers Home, login, sign-up, email verification, password reset, artwork details, regular and exhibition uploads, own and other profiles, exhibitions list, exhibition details, leaderboard, My Submissions, Review Submissions, the notifications route, settings, admin users and admin reports. The primary matrix used desktop English and mobile Arabic at 390 px. Public and administrator fixtures were used where applicable. The restricted-profile case used an account without profile access.

The browser audit checked route mounts and reproduced the actions above. The existing automated suite exercised additional controls and includes regression coverage for these fixes. Physical devices, real signed-in production accounts, and exhaustive element-by-element interaction coverage are outside the evidence in this report.

## Release

The fixes are on a separate frontend branch for review. There are no backend or database changes.

### Verification results

- All 24 production route and account combinations mounted in English desktop and all 24 mounted in Arabic mobile, with zero browser exceptions in those fixtures.
- A 24-case English desktop development pass also rendered every route with the permitted fixture and recorded zero browser exceptions.
- Concurrent requests for the signed-in profile on the Arabic mobile artwork and own profile pages went from two to one in the same browser replay.
- The production TypeScript, Vite and SEO build passed. The suite passed 126 source checks and 499 Vitest tests.
