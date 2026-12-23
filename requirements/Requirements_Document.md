# TrekMate – Requirements Document

**Project:** TrekMate – a web platform connecting trekkers with local trekking guides in Nepal
**Team:** Pratik Bhandari, Prashant Lamichhane, Krish Shrestha
**Version:** 1.0

---

## 1. Purpose

This document lists the functional and non-functional requirements for version 1 of TrekMate, and the techniques used to gather them.

## 2. Requirement gathering techniques

| Technique | What the team did | What it produced |
|---|---|---|
| Personal brainstorming | Listed the essential features needed to connect trekkers with local guides | The first feature list and the two user types |
| Online research | Studied NepGem, Get Your TREK Guide, Valpiko and Private Guide World | Ideas for guide discovery, profile layout, filtering and the booking workflow |
| Observation | Looked at how trekkers search for guides and how guides present their services | The problems of scattered information and hard-to-compare guides |
| Document analysis | Reviewed trekking routes, guide qualifications, licences and trekking requirements in Nepal | The licence verification requirement and the guide profile fields |

## 3. Functional requirements

### A. Registration and login
| ID | The system shall | User stories |
|---|---|---|
| FR-A1 | Allow a new user to register as a Trekker or a Guide | TS01, GS01 |
| FR-A2 | Validate registration details and show an error for invalid input | TS01, GS01 |
| FR-A3 | Allow registered users to log in and log out securely | TS01, GS01 |
| FR-A4 | Open the dashboard that matches the user's role | TS01, GS01 |

### B. Trekker management
| ID | The system shall | User stories |
|---|---|---|
| FR-B1 | Allow trekkers to view and update their personal profile | TS02 |
| FR-B2 | Display a list of available guides | TS03 |
| FR-B3 | Allow trekkers to search and filter guides by location, route, experience, language and price | TS04 |
| FR-B4 | Display a detailed guide profile with experience, routes, languages, licence status and price | TS05 |
| FR-B5 | Allow trekkers to save guides to, view and remove guides from a favourites list | TS06 |

### C. Guide management
| ID | The system shall | User stories |
|---|---|---|
| FR-C1 | Allow guides to create and update a professional profile with a photo and contact details | GS02 |
| FR-C2 | Allow guides to submit licence details for verification and view the licence status (Pending, Verified, Rejected) | GS03 |
| FR-C3 | Allow guides to list their years of experience and the routes they have guided | GS04 |
| FR-C4 | Allow guides to add their location, contact information and languages | GS05 |
| FR-C5 | Allow guides to set and update their guiding price | GS06 |
| FR-C6 | Allow guides to mark dates as available or unavailable | GS07 |

### D. Booking management
| ID | The system shall | User stories |
|---|---|---|
| FR-D1 | Allow trekkers to send a booking request with destination, start date, duration, number of trekkers and additional requirements | TS07 |
| FR-D2 | Validate booking details and save a valid request with the status Pending | TS07 |
| FR-D3 | Allow guides to view incoming booking requests and their details | GS08 |
| FR-D4 | Allow guides to accept (status Accepted) or reject (status Rejected) a request | GS09 |
| FR-D5 | Allow trekkers to confirm an accepted booking (status Confirmed) or cancel a booking (status Cancelled) | TS09 |

### E. My Activity and notifications
| ID | The system shall | User stories |
|---|---|---|
| FR-E1 | Show each user their upcoming, ongoing and completed treks and booking history | TS10, GS11 |
| FR-E2 | Notify the guide when a new booking request arrives, or a booking is confirmed or cancelled | GS10 |
| FR-E3 | Notify the trekker when a guide accepts or rejects a request | TS08 |

### F. Administrator management (backend)
| ID | The system shall | Supports |
|---|---|---|
| FR-F1 | Allow the administrator to manage trekker and guide accounts, including suspending accounts | All users |
| FR-F2 | Allow the administrator to review licences and approve or reject them | GS03 |
| FR-F3 | Allow the administrator to remove inaccurate or misleading profile information | All users |

**Booking statuses:** Pending, Accepted, Confirmed, Rejected, Cancelled, Completed. A guide accepts first; the trekker then gives the final confirmation.

## 4. Non-functional requirements

| ID | Quality | Requirement |
|---|---|---|
| NFR01 | Usability | The interface is simple enough for first-time trekkers and guides to use without help |
| NFR02 | Performance | Pages, guide profiles and search results load quickly |
| NFR03 | Security | Login is secure, passwords are stored safely, and each role reaches only its own features |
| NFR04 | Reliability | Booking records and statuses stay consistent and accurate |
| NFR05 | Availability | The platform is online whenever users need it |
| NFR06 | Responsiveness | The platform works on desktop, tablet and mobile screens |
| NFR07 | Data integrity | Profile and booking data stay correct and complete |
| NFR08 | Scalability | The system can grow with more users and bookings |
| NFR09 | Maintainability | The system is easy to update and improve |
| NFR10 | Privacy | Personal contact details are shared only as intended |

## 5. Out of scope (future development)

Online payment processing · Flight and hotel reservations · Trekking equipment rental · GPS tracking and live location · Weather forecasting · AI-based guide recommendations · In-app voice and video calls · Automated trekking permits · Dedicated mobile application
