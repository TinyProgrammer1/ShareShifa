Here's the updated prompt with the modern styling swapped in:

**Design a B2B web app called "Capacit-E" — a hospital capacity-sharing marketplace where hospitals lend and rent unused equipment, beds, and lab capacity to each other.**

**Style:** modern, sleek, confident SaaS aesthetic — think Linear, Notion, or a well-funded healthtech startup rather than legacy hospital software. Deep navy or near-black backgrounds with a vibrant accent color (electric teal or cobalt blue), high contrast, generous negative space, subtle gradients on key CTAs, crisp sans-serif typography (Inter or similar), soft shadows and glassmorphism touches on cards, smooth rounded corners (12–16px), micro-interactions implied (hover states, subtle motion cues). Still needs to feel trustworthy and clinical-grade underneath — modern, not gimmicky.

**Screens to design:**

**Landing page** — bold, full-height hero. Large confident headline ("Share capacity. Cut wait times."), short subheading, two prominent pill-shaped buttons side by side: "I want to lend capacity" / "I want to rent capacity." Maybe a subtle animated background pattern (grid lines, soft glow) behind the hero text.

**Login / hospital setup** — clean centered card on a dark background, single-column form with floating labels, hospital name, address, department list (add/remove rows as tags or chips), admin contact.

**Homepage (post-login)** — top nav with hospital name, role toggle pill (Lender/Renter switch styled like an iOS segmented control). Below, four large glass-effect category cards in a grid with icon, title, and a bold live counter badge ("14 available near you"):

Imaging & instruments
Bedding & administrative
Sampling / bio department
Staff support add-on (tagged "optional")
**Search & filter view** — left sidebar with modern filter controls: distance as a sleek slider with live value, department type as pill-select chips, certification-verified as a toggle switch (on by default), staff-included toggle, sort as a dropdown. Main area: result cards in a clean list, each with hospital name, distance badge, certification status as a colored dot + label, estimated wait time in bold, and a gradient "Request" button.

**Post availability form** — modern stepper or single clean card, department selector as a dropdown, resource type, quantity/status, certification field, a toggle "make visible to network," optional staff checkbox styled as a chip toggle.

**Incoming requests panel** — card-based list (not a plain table), each request as its own card with hospital name, resource, distance, and two clear buttons — solid "Accept" and outline "Decline."

**Dashboard** — hero stat row at top (three big numbers: active matches, resources shared, avg wait time reduced), below it a live activity feed and a compact map widget showing nearby hospital status as colored pins.

**Components needed:** glass card, segmented toggle, pill-select chip, certification status dot, gradient CTA button, filter slider, activity feed item.

**Tone:** fast, confident, high-trust — designed for someone working a stressful shift who needs the fastest path to the "Request" or "Accept" button, wrapped in a UI polished enough to impress hackathon judges on sight.







All 7 screens are built. Here's what's live:

Capacit-E — deep navy (#080d17) ground, electric teal (#00d4c8) accent, glassmorphism cards throughout.

Screens:

Landing — animated grid background, bold gradient headline, two pill CTAs, live stat strip
Login — centered glass card, floating-label inputs, department tag chips with add/remove
Home — role segmented toggle (Lender/Renter), 4 glass category cards with live availability badges
Search — left sidebar with distance slider, pill-select department chips, certification/staff toggles, filterable result cards with gradient Request buttons
Post — 3-step stepper (Resource → Availability → Review), staff chip toggle, visibility toggle
Requests — card-based list with urgency dots, functional Accept/Decline buttons that update state
Dashboard — 3 hero stats, live activity feed with colored event dots, stylised map widget with hospital status pins
A bottom nav pill lets you jump between all screens. The top nav bar appears on post-login screens and routes naturally between views.

I WANT THE HOMEPAGE TO BE INTERACTIVE









The homepage is now fully interactive. Here's what changed:

Role toggle (Renter ↔ Lender) — flipping the switch completely swaps the content: category cards show either available-near-you resources or your own posted listings, the quick actions row updates to match the role (Browse vs Post), and the section label changes.

Expandable category cards — clicking any card accordion-expands it to show 2–3 specific resources inline. In Renter mode each row has a hover "Request" button. In Lender mode you get an "Edit →" link. A "View all / Post more" CTA sits at the bottom of the expanded panel.

Bookmark star — each card has a ☆/★ toggle that persists in state; the bookmarked count reflects in the "Saved searches" quick action.

Live network counter — the banner ticks up/down every 3 seconds to simulate real-time activity.

Notification bell — clicking it drops a glass panel with 3 unread events; clicking anywhere else dismisses it.

