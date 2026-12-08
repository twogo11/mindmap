# Product

<!-- impeccable:product-schema 1 -->

## Platform
web

## Users
MGM121 course students who are studying strategic management and their instructor, who reviews the team's academic project. The team presents course concepts and examples; the instructor should be able to follow the progression and inspect a selected concept.

## Product Purpose
An interactive learning website that organizes Strategic Management, Chapter 04 into seven connected themes. Success means a student can explain the concepts and how they relate, while an instructor can inspect lecture-based definitions, examples, and source pages.

## Positioning
The site turns the existing lecture's 35 concepts into a guided visual learning journey, then reunites the chapters in an explorable mind map. It preserves lecture definitions, labels examples as lecture or supplemental where that distinction exists, and links to the source PDF pages.

## Operating Context
SЭЗИС · MGM121 — Менежментийн үндэс, class 1-29, Олон улсын худалдаа + AI. A five-person team presents the project to an instructor; individual student codes are private team-identification details and must not be added to public social metadata.

## Capabilities and Constraints
Seven chapter scenes with progressive, user-controlled concept reveals; lecture details, examples, reflection prompts, and PDF page links; a final expandable mind map with pan, zoom, and touch support; responsive mobile navigation; keyboard navigation; progress persistence; reduced-motion support. Keep Next.js, TypeScript, and Tailwind architecture, avoid backend/database and unnecessary dependencies. Preserve the existing course content and branding assets. Do not invent academic facts or portray supplemental examples as lecture claims.

## Brand Commitments
Course identity: СЭЗИС · MGM121. Five team members: Хатанбаатар Эгшиглэн — B26FA1585; Мөнхбат Төгөлдөр — B26FA1521; Баттулга Мандуул — B26FA1552; Баатархүү Үлэмжнасан — B26FA1576; Өнөржаргал Тэргэл — B26FA1524. Show names at the opening and full names plus codes in closing credits.

## Evidence on Hand
Existing lecture-derived data in `public/strategy-map.js` contains 35 topics with definitions, points, examples, questions, and source page numbers. Lecture PDF: `public/assets/lecture.pdf`. Brand assets: `public/mindmap-icon.png`, `public/mindmap-favicon.ico`, and `public/mindmap-og.png`.

## Product Principles
- Reveal one connected idea at a time.
- Keep definitions and examples anchored to the lecture source.
- Show relationships with diagrams suited to each concept.
- Let the learner control the pace and return to completed material.
- Keep the final map usable on touch screens.

## Accessibility & Inclusion
Use readable Mongolian Cyrillic typography, keyboard-operable controls, comfortable mobile touch targets, clear focus states, and respect `prefers-reduced-motion`.


