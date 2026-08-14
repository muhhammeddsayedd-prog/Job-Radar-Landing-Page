---
name: Job Radar
description: A living career radar that makes AI assistance feel clear, human, and in motion.
colors:
  ink: "#0B0F0D"
  paper: "#F2F3F0"
  surface: "#FFFFFF"
  radar-green: "#79F052"
  radar-green-deep: "#3CB51E"
  radar-mist: "#E3FFD7"
  signal-blue: "#6D78FF"
  signal-amber: "#FFD46A"
  muted: "#68706B"
  line: "#DDE2DC"
typography:
  display:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(3.5rem, 8vw, 6rem)"
    fontWeight: 720
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 450
    lineHeight: 1.6
rounded:
  control: "12px"
  card: "16px"
  shell: "24px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  button-accent:
    backgroundColor: "{colors.radar-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Design System: Job Radar

## Overview

**Creative North Star: "The Living Radar Desk"**

Job Radar feels like a bright, precise career operations desk that has quietly come alive. The supplied white-and-black reference remains the compositional anchor; green signals indicate live agent activity, while occasional blue and amber markers distinguish documents, advice, and active opportunities.

The experience is crisp and optimistic, never sci-fi theatrical. Motion is concentrated into radar sweeps, scanning passes, soft orbital paths, and interface elements that visibly complete work.

**Key Characteristics:**

- High-contrast editorial typography over a calm paper field.
- Black work surfaces balanced by sharp white cards.
- Acid-green live signals used as meaningful state, not decoration.
- Asymmetric bento compositions that demonstrate the product.
- Motion that suggests continuous agent activity while preserving legibility.

## Colors

The palette is restrained black and paper with radar green carrying the product's live state.

### Primary

- **Radar Green** (#79F052): Primary activation, live indicators, and agent-generated success states.
- **Deep Radar Green** (#3CB51E): Accessible green text and focus details on light surfaces.

### Secondary

- **Signal Blue** (#6D78FF): Documents and connected-platform moments.
- **Signal Amber** (#FFD46A): Early access, human guidance, and warm emphasis.

### Neutral

- **Ink** (#0B0F0D): Primary text, navigation, and high-contrast panels.
- **Paper** (#F2F3F0): Page surround and quiet section fields.
- **Surface** (#FFFFFF): Main page and cards.
- **Muted** (#68706B): Secondary copy.
- **Line** (#DDE2DC): Dividers and precise card borders.

**The Live Signal Rule.** Radar green marks action, presence, or positive agent output. It is never scattered as generic decoration.

## Typography

**Display Font:** Manrope (Arial fallback)
**Body Font:** Manrope (Arial fallback)

**Character:** Dense, modern, and highly legible. Display copy is compact and commanding; supporting copy remains open and calm.

### Hierarchy

- **Display** (720, clamp(3.5rem, 8vw, 6rem), 0.9): One hero statement only.
- **Headline** (700, clamp(2.25rem, 5vw, 4.5rem), 0.98): Major section statements.
- **Title** (680, 1.25–1.6rem, 1.1): Feature and plan titles.
- **Body** (450, 1rem, 1.6): Descriptive copy, capped around 68ch.
- **Label** (700, 0.75rem, 0.08em): Real statuses and metadata only.

**The Compressed Promise Rule.** Headlines use short declarative phrases and balanced line breaks; dense paragraphs never compete with them.

## Layout

The page sits inside a 24px-radius white shell on a soft paper surround. Content uses a 1180px maximum canvas, with intentionally narrower reading columns for persuasion copy. Sections alternate between centered editorial statements, asymmetric demonstration grids, and full-width dark work surfaces. At tablet and mobile sizes, dense bento groups become a single narrative stack and side rails disappear.

## Elevation & Depth

Depth is ambient and shallow. Resting cards use a fine line or a soft offset shadow, not both at equal strength. Interactive states gain a precise dark offset or colored light spill that follows the cursor.

### Shadow Vocabulary

- **Ambient:** `0 24px 70px rgba(11, 15, 13, 0.08)` for major floating surfaces.
- **Lift:** `0 12px 30px rgba(11, 15, 13, 0.10)` for interactive cards.
- **Hard Signal:** `0 5px 0 #0B0F0D` for playful, rare CTA emphasis.

## Shapes

Cards use 16px corners; controls use 12px corners; the containing page shell uses 24px corners. Pills are reserved for compact statuses, toggles, and filter controls. Radar circles and orbital lines supply the signature geometry without changing the underlying component shapes.

## Components

### Buttons

- **Shape:** Compact 12px corners with a minimum 44px target.
- **Primary:** Ink surface, white label, direct arrow cue.
- **Accent:** Radar-green surface, ink label, used for primary conversion.
- **Hover / Focus:** 1–2px lift, slight arrow travel, and a visible green focus ring.

### Chips

- **Style:** Small status pills with restrained tinted surfaces.
- **State:** A dot or icon accompanies color so state is never color-only.

### Cards / Containers

- **Corner Style:** 16px.
- **Background:** White for product demonstrations; ink for high-emphasis work surfaces.
- **Shadow Strategy:** Border at rest, ambient lift on interaction.
- **Internal Padding:** 20–32px depending on content density.

### Inputs / Fields

- **Style:** White field, ink text, line border, 12px corners.
- **Focus:** Ink border plus a 3px translucent radar-green ring.
- **Error / Disabled:** Plain-language text remains visible; color is secondary.
- **Preview behavior:** Early-access submission must state explicitly when data is not sent or stored.

### Navigation

A compact floating dock on desktop, full-width bar inside the shell on mobile. The active item uses a dark fill or a single live dot, not an underline.

### Radar Field

Concentric rings, a rotating scan wedge, and small signal blips communicate live agent work. It is an illustrative background device, never a data chart.

### Agent Workflow Rail

A compact five-stage route—Match, Prepare, Connect, Refine, Move—carries one live signal through the product story. It connects demonstrations without turning the page into a numbered process diagram.

## Do's and Don'ts

### Do:

- **Do** keep the page predominantly white so live states remain meaningful.
- **Do** vary the scroll rhythm between quiet statements and dense product demonstrations.
- **Do** give every motion sequence a reduced-motion fallback.
- **Do** label illustrative pricing and testimonial content honestly.

### Don't:

- **Don't** replace the Spline agent with a static bot image.
- **Don't** use green for inactive metadata or generic borders.
- **Don't** repeat identical icon-card grids down the page.
- **Don't** animate layout properties or bury the primary action inside decorative motion.
