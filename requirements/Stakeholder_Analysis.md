# TrekMate – Stakeholder Analysis

**Project:** TrekMate – a web platform connecting trekkers with local trekking guides in Nepal
**Version:** 1.0

---

## 1. Stakeholders

| Stakeholder | Type | Needs and interests | Influence | Interest | How they use TrekMate |
|---|---|---|---|---|---|
| Trekker | Primary user | Find a trustworthy, suitable guide; compare experience, licence, languages and price; book without scattered messages | High | High | Trekker dashboard: search, profiles, favourites, bookings, My Activity |
| Guide | Primary user | Present skills professionally; reach more clients; control prices and availability; manage requests in one place | High | High | Guide dashboard: profile, licence, prices, availability, booking requests |
| Administrator | Internal user (backend) | Keep the platform trustworthy and its information accurate | Medium | High | Admin panel: manage users, verify licences, remove inaccurate information |
| Project team | Internal | Deliver complete, consistent documents on time | High | High | Trello, GitHub, diagram and testing tools |

## 2. Power–interest grid

| | **Low interest** | **High interest** |
|---|---|---|
| **High influence** | Keep satisfied | **Manage closely:** Trekker, Guide, Project team |
| **Medium or low influence** | Monitor | **Keep informed:** Administrator |

## 3. Why the administrator is backend only

The administrator is not an actor in the use case diagram, because trekkers and guides never interact with it directly. Its work still matters to them:

- **Trust:** trekkers see only guides whose licences have been checked.
- **Safety:** fake or abusive accounts can be suspended.
- **Accuracy:** wrong or misleading profile information is removed.

## 4. Stakeholder needs mapped to requirements

| Stakeholder | Key needs | Functional areas |
|---|---|---|
| Trekker | Discover, compare, save and book guides; track treks | A, B, D, E |
| Guide | Build a verified profile; manage prices, availability and requests | A, C, D, E |
| Administrator | Verify licences; keep data accurate | F |
