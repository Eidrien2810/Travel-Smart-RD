# Design System Document: The Precision Voyager

## 1. Overview & Creative North Star
**Creative North Star: "The Architectural Concierge"**

This design system rejects the "template-first" mentality of modern web apps. Instead, it draws inspiration from high-end architectural blueprints and premium editorial journals. It treats travel not as a series of chaotic bookings, but as a structured, engineered itinerary. 

To move beyond "standard UI," we utilize **Intentional Asymmetry** and **Tonal Depth**. By breaking the rigid 12-column grid with overlapping elements and dramatic typography scales, we create an experience that feels bespoke. We replace structural lines with mathematical white space and shifting surface values, ensuring the interface feels like a "Serious Engineering Project"—precise, authoritative, and sophisticated.

---

## 2. Colors
Our palette is rooted in the "Deep Navy" of maritime charts and the "Vibrant Teal" of modern radar systems.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders to section content. Boundaries must be defined solely through background color shifts. Use `surface-container-low` sections sitting on a `surface` background to define regions. 

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. Use the following tiers to create "nested" depth without shadows:
- **Base Layer:** `surface` (#f8f9fa)
- **Secondary Sectioning:** `surface-container-low` (#f3f4f5)
- **Tertiary/Active Elements:** `surface-container-high` (#e7e8e9)
- **Interactive Floating Elements:** `surface-container-lowest` (#ffffff) with Glassmorphism.

### The "Glass & Gradient" Rule
To avoid a flat "Bootstrap" feel, floating elements (modals, dropdowns) must use **Glassmorphism**. 
- **Value:** `surface-container-lowest` at 80% opacity with a `24px` backdrop-blur.
- **Signature Textures:** For primary CTAs and Hero backgrounds, use a subtle linear gradient transitioning from `primary` (#041627) to `primary-container` (#1a2b3c) at a 135-degree angle. This adds "soul" and depth that flat hex codes lack.

---

## 3. Typography
We utilize a dual-font strategy to balance engineering precision with editorial elegance.

*   **Display & Headlines (Manrope):** Chosen for its geometric precision and modern "tech-forward" ligatures. 
    *   *Role:* High-contrast hierarchy. Use `display-lg` for destination names and `headline-md` for section titles to convey authority.
*   **Body & Labels (Inter):** The workhorse. Inter’s tall x-height ensures maximum legibility for dense travel data (flight numbers, coordinates, prices).
    *   *Role:* Information density. Use `body-md` for descriptions and `label-sm` for metadata.

**The Editorial Scale:** We leverage extreme contrast. Pair a `display-sm` headline with `label-md` uppercase sub-headers (tracking: 0.1em) to create a "Magazine" feel that guides the eye through complex itineraries.

---

## 4. Elevation & Depth
In this system, elevation is a product of light and layering, not "boxes."

*   **The Layering Principle:** Stacking is our primary tool. Place a `surface-container-lowest` card on a `surface-container-low` background. The subtle delta in hex values creates a soft, natural lift.
*   **Ambient Shadows:** If a floating effect is mandatory (e.g., a floating action button), use a "Whisper Shadow": `Y: 8px, Blur: 24px, Color: on-surface (4% opacity)`. Never use pure black or high-opacity shadows.
*   **The "Ghost Border" Fallback:** If accessibility requires a container boundary, use the `outline-variant` (#c4c6cd) at **15% opacity**. This provides a "suggestion" of a line without breaking the minimalist flow.
*   **Tactile Feedback:** On hover, instead of a shadow, shift the background from `surface-container-low` to `surface-container-highest`.

---

## 5. Components

### Cards & Lists
*   **Constraint:** Forbid the use of divider lines. 
*   **Execution:** Separate list items using the Spacing Scale (e.g., `spacing-4` / 1.4rem). Use a `surface-container-low` background for the even-numbered rows in dense data tables to maintain rhythm.
*   **Travel Context:** Cards should utilize `xl` (0.75rem) corner radius to feel approachable yet modern.

### Buttons
*   **Primary:** `primary` background, `on-primary` text. No border.
*   **Secondary (The 'Smart' Accent):** `secondary-container` (#67fcc6) with `on-secondary-container` (#007354) text. Use this for "AI/Smart" features like "Optimize Route."
*   **Tertiary:** Transparent background with `primary` text. Use for low-emphasis actions like "Cancel" or "Back."

### Input Fields
*   **Visual Style:** Ghost-style inputs. No bottom line, no full box. Use `surface-container-highest` as a subtle background fill with an `md` (0.375rem) radius.
*   **States:** On focus, the background remains, but a `2px` `secondary` (teal) "indicator" appears only on the left edge of the input—mimicking a cursor or a "live" signal.

### Specialized Travel Components
*   **The Itinerary Timeline:** A vertical line utilizing `outline-variant` at 20% opacity. Icons are placed in `surface-container-lowest` circles to "break" the line, creating a sense of progression.
*   **Status Badges:** Use `secondary-fixed-dim` for "Confirmed" and `error-container` for "Delayed." Badges should have `full` roundedness and `label-sm` bold typography.

---

## 6. Do’s and Don’ts

### Do:
*   **Use White Space as a Tool:** Use `spacing-12` (4rem) between major sections to let the "Engineering" feel breathe.
*   **Align to the Baseline:** Ensure all typography sits on a consistent vertical rhythm.
*   **Subtle Animation:** Use `200ms ease-out` for all hover states. Transitions should feel "oiled," like high-end machinery.

### Don’t:
*   **Don't use 100% Black:** Use `on-primary-fixed` (#0b1d2d) for text to maintain the navy-tonal integrity.
*   **Don't use Standard Icons:** Only use high-quality, thin-stroke (1.5pt) SVG icons. Avoid filled icons unless in an "active" state.
*   **Don't Over-Color:** The teal (`secondary`) is a surgical tool. If everything is teal, nothing is "smart." Use it only for key conversion points or AI-driven insights.

---

## 7. Spacing & Logic
All layouts must follow the defined spacing scale. For card padding, use `spacing-4` (1.4rem) for internal content and `spacing-6` (2rem) for external margins. This "wide" padding strategy reinforces the premium, minimalist vibe of the design system.