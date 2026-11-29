# Avenlyra SkillHub delivery outcomes

## Post-login role-aware workspace
- [ ] The application automatically presents distinct Administrator and Employee experiences, with contextual navigation and a visible role-aware workspace shell.
- [ ] Preserve the Avenlyra identity: Dark Navy, teal/cyan accents, light workspace, premium enterprise SaaS components, consistent typography and spacing.

## Employee discovery experience
- [ ] Home is a dynamic approved-content video discovery feed with Featured by Administration, Recommended for You, Trending Skills, Recently Uploaded, Employees You Follow, and Most Popular Knowledge Videos sections.
- [ ] Each video card exposes thumbnail/preview, employee identity, title, description, skill tags, category, date, views, likes, comments, follow, profile, watch, share, and Request Assistance actions.
- [x] Feed-integrated search supports employee, username, skill, title, category, and department discovery with filters.
- [ ] Employee profiles expose professional summary, level, badges, skills, approved videos, achievements, followers/following, follow/unfollow, and request assistance actions.

## Social and knowledge workflow
- [ ] Following is represented as a deduplicated employee-to-employee relationship and drives a personalized Following view.
- [ ] Upload Video presents a professional upload entry with file, title, description, category, tags, related skills, thumbnail, visibility, notes, preview, progress, and Pending/Approved/Rejected status language.
- [ ] My Requests separates Received and Sent requests and supports accept, decline, reschedule, details, completion, and traceable lifecycle language.
- [ ] Request Assistance opens a form containing request title, description, related video, skill, preferred date/time, session type, and notes.

## Gamification and notifications
- [x] Rank explains the demo scoring model (+100 approved video, +75 completed session, +5 capped helpful reaction, +25 per 500-view milestone), shows level thresholds, current points, progress, and organizational leaderboard; server-side point transactions remain to be persisted.
- [ ] Notifications center includes follower, moderation, requests, sessions, likes/comments, followed videos, featured videos, levels, badges, and rewards; unread state is visible.

## Administrator center
- [ ] Admin dashboard presents total employees, active employees, uploaded/pending/approved/rejected videos, views, followers, assistance requests, completed requests, sessions, and contributions, plus engagement/trend/popularity/contributor analytics.
- [ ] User Management, Video Categories, Video Management/moderation, Rankings & Leaderboard, Request Management, Integrations, Audit Logs, and Organization Settings are represented in operational navigation.
- [ ] Video moderation presents Pending Approval, Approved, Rejected, and Archived/Deleted tabs with metadata and approve/reject/delete/archive/edit/notes actions.
- [ ] Featured organizational video publishing is clearly distinguished from employee content.

## Platform foundations
- [ ] Keep authentication, database, and tRPC architecture intact; future domain tables must enforce tenant isolation, ownership, moderation authorization, secure file access, auditable points, and valid request state transitions server-side.
- [ ] Serve `GET /manus-routes.json` with the current SPA route set.
- [ ] Run typecheck, build, and a read-only implementation review; fix confirmed issues before checkpointing.

## Employee top-navigation workspace
- [ ] A regular employee lands on a polished workspace with animated top navigation for `Feed`, `Upload`, `Saved`, and `Requests`, plus a profile entry; Feed includes integrated search instead of a separate Search destination.
- [x] Feed shows user-posted videos in a mobile-first TikTok-style vertical snap feed with prominent video cards, side actions, category chips, integrated search; the separate Rank workspace shows employee position, points, level, and nearest-competitor gap; selecting a category filters the visible videos to that category.
- [ ] Search supports finding an employee, a specific video, or a skill, with visible result-type filters.
- [ ] Upload lets an employee choose a video, enter title and description, add hashtags, choose a category, choose a video background color, and submit it for review.
- [ ] Saved lists bookmarked videos; Requests separates received and sent requests with status labels.
- [ ] Profile supports edit affordances for title and photo, shows followers, experience years, level progress, badges, a LinkedIn badge action, and a `My Videos` section.
