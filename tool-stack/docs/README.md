# Tool Stack Dashboard - Design Documentation

Complete UI/UX design specification and implementation guide for the Tool Stack Dashboard.

---

## Overview

The Tool Stack Dashboard is a modern, dark-themed interface for discovering and managing Claude Code components across three categories: Agents (15), Skills (22), and MCP Servers (13). The design prioritizes simplicity, clarity, and delightful interactions.

**Key Statistics:**
- Total components: 50
- Agents: 15 (Purple theme)
- Skills: 22 (Blue theme)
- MCP Servers: 13 (Green theme)
- Responsive breakpoints: 5
- Color tokens: 30+
- Component types: 20+

---

## Documentation Files

### 1. UI_UX_DESIGN.md (30KB)
**Comprehensive design specification document**

Complete design guidelines including:
- Component hierarchy and layout architecture
- Responsive breakpoints and grid system
- Color palette and typography system
- Interaction patterns and animations
- Card component design
- Search and filter functionality
- Header and navigation structure
- Accessibility specifications (WCAG AA/AAA)
- Error and empty states
- Dark mode implementation
- Component specifications by category
- Performance considerations

**Use when:** Understanding the overall design system and philosophy

**Key sections:**
- Layout architecture with ASCII diagrams
- 5 responsive breakpoints with layout adjustments
- 8px grid system specifications
- Dark mode color palette (30+ colors)
- Type scale with 8 size levels
- Animation timing functions
- Keyboard navigation reference

---

### 2. DESIGN_TOKENS.md (14KB)
**Design system tokens and implementation values**

Exact values for all design properties:
- CSS custom properties (variables)
- SCSS/SCSS map format
- JavaScript/TypeScript constants
- Tailwind CSS configuration
- Animation keyframes
- Z-index reference
- Spacing scale
- Color tokens

**Use when:** Implementing the design in code

**Formats provided:**
- CSS variables for vanilla CSS
- SCSS maps for SCSS/SASS
- TypeScript constants for JS/TS projects
- Tailwind configuration
- ESLint-compatible patterns

**Quick reference:**
- 8px base unit
- 280px sidebar width
- 64px header height
- Category colors: Purple (#9D4EDD), Blue (#3A86FF), Green (#06D6A0)
- Dark backgrounds: #0F1419 (primary), #1A1E27 (secondary), #252B36 (tertiary)

---

### 3. COMPONENT_BREAKDOWN.md (20KB)
**Detailed component specifications and implementation guide**

Complete breakdown of every component:
- Layout components (Header, Sidebar, Main Content)
- Card components (Component Card with states)
- Navigation components (Filter chips, Pagination)
- Modal components (Detail Modal)
- Form components (Search, Checkboxes, Radio buttons)
- Utility components (Badges, Tags, Spinners, Toasts)

**Use when:** Building individual components

**For each component:**
- Purpose and location
- Visual structure (ASCII diagrams)
- JSX/React code examples
- Precise dimensions and spacing
- All states (idle, hover, active, focus, disabled, loading)
- Sub-components breakdown
- Accessibility requirements

**Quick reference:**
- Card dimensions: 280px × 280px (fixed height)
- Modal width: 600px (desktop), 90vw (mobile)
- Header height: 64px
- Sidebar width: 280px (desktop), 60px (collapsed)

---

## Design System Overview

### Layout Structure

```
Header (64px, sticky, z-100)
├── Logo/Title
├── Search Box
└── Theme Toggle + Profile Menu

Body (full width)
├── Sidebar (280px desktop, 60px tablet, overlay mobile)
│   ├── Categories Navigation
│   ├── Sort Options
│   └── Advanced Filters
│
└── Main Content
    ├── Filter Chip Bar (sticky)
    ├── Card Grid (responsive 1-5 columns)
    │   ├── Component Card 1 (280×280px)
    │   ├── Component Card 2
    │   └── ... (paginated)
    └── Pagination/Load More
```

### Color System

**Background Colors (Dark Mode):**
- Primary: `#0F1419` (main background)
- Secondary: `#1A1E27` (cards, modals)
- Tertiary: `#252B36` (hover states, inputs)

**Category Colors:**
| Category | Primary | Light | Dark |
|----------|---------|-------|------|
| Agents | `#9D4EDD` (Purple) | `#E0AAFF` | `#5A189A` |
| Skills | `#3A86FF` (Blue) | `#90E0FF` | `#0D47A1` |
| MCPs | `#06D6A0` (Green) | `#72DDF7` | `#118B7A` |

**Text Colors:**
- Primary: `#FFFFFF` (white, main text)
- Secondary: `#B8BFCC` (gray, secondary text)
- Tertiary: `#6B7280` (dark gray, captions)

### Typography

**Font Stack:** `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`

**Scale:**
- H1: 32px / 600 weight / 1.2 line-height
- H2: 24px / 600 weight / 1.3 line-height
- H3: 18px / 600 weight / 1.4 line-height
- Body: 14px / 400 weight / 1.5 line-height
- Small: 12px / 400 weight / 1.4 line-height
- Caption: 11px / 400 weight / 1.3 line-height

### Spacing System

Uses 8px base unit:
- xs = 4px (0.5×)
- sm = 8px (1×)
- md = 16px (2×)
- lg = 24px (3×)
- xl = 32px (4×)
- 2xl = 48px (6×)
- 3xl = 64px (8×)

### Responsive Breakpoints

| Breakpoint | Range | Layout |
|-----------|-------|--------|
| Mobile | 320-480px | 1 column, hamburger menu |
| Tablet | 481-768px | 2 columns, icon sidebar |
| Laptop | 769-1024px | 3 columns, full sidebar |
| Desktop | 1025-1440px | 4 columns, standard |
| Large | 1441px+ | 5 columns, enhanced |

---

## Key Features

### 1. Component Discovery
- Browse 50 components across 3 categories
- Search by name, description, or tags
- Filter by category, status, and difficulty
- Sort by recent, alphabetical, popular, or last updated

### 2. Visual Hierarchy
- Category color coding (Purple/Blue/Green)
- Clear card hierarchy with descriptions
- Icon indicators for quick recognition
- Badge system for status/type

### 3. Interaction Patterns
- Smooth hover animations (200ms standard)
- Detail modal with 300ms entrance
- Filter application with card reflow
- Keyboard navigation support

### 4. Accessibility
- WCAG AA compliance for color contrast (minimum 4.5:1)
- Full keyboard navigation
- Screen reader support with ARIA labels
- Respects prefers-reduced-motion

### 5. Responsive Design
- Mobile-first approach
- Adaptive grid system
- Collapsible sidebar on mobile
- Touch-friendly tap targets (44px minimum)

### 6. Dark Mode First
- All colors optimized for dark theme
- Smooth transitions at breakpoints
- Theme toggle in header
- Persistent theme preference

---

## Animation Guidelines

### Timing Functions
- **Standard (default):** `cubic-bezier(0.34, 1.56, 0.64, 1)` - 200ms
- **Fast (interactions):** 150ms ease-out
- **Slow (modals):** 300ms with standard curve
- **Exit:** `cubic-bezier(0.4, 0, 0.2, 1)` - 200ms

### Common Patterns
- Card hover: 4px translateY with shadow
- Modal entry: Fade + scale + slide-up
- Filter application: Fade cards, reflow, fade in
- Sidebar toggle: Slide from left with backdrop

### Accessibility
- All animations respect `prefers-reduced-motion`
- Disable on reduced motion preference
- Keep critical information visible during animations
- Avoid autoplay of animations

---

## Implementation Checklist

### Phase 1: Foundation (MVP)
- [ ] Set up design token system
- [ ] Build header component
- [ ] Build sidebar navigation
- [ ] Build component card
- [ ] Build main content grid
- [ ] Implement responsive layout

### Phase 2: Interactivity
- [ ] Implement search functionality
- [ ] Add filter chip system
- [ ] Build detail modal
- [ ] Add animations
- [ ] Implement pagination

### Phase 3: Polish
- [ ] Add error/empty states
- [ ] Toast notifications
- [ ] Loading skeletons
- [ ] Theme toggle
- [ ] Accessibility audit

### Testing Checklist
- [ ] Responsive design at 5 breakpoints
- [ ] Keyboard navigation (Tab, Enter, ESC)
- [ ] Screen reader testing
- [ ] Color contrast validation (WCAG AA)
- [ ] Animation performance (60 FPS)
- [ ] Cross-browser compatibility

---

## Developer Quick Start

### 1. Extract Design Tokens
```typescript
import { COLORS, SPACING, BREAKPOINTS } from '@/tokens';

const style = {
  background: COLORS.bg.secondary,
  padding: SPACING.lg,
  borderRadius: '12px',
};
```

### 2. Use CSS Variables
```css
.card {
  background: var(--color-bg-secondary);
  padding: var(--spacing-md);
  transition: var(--transition-standard);
}
```

### 3. Reference Component Specs
- See COMPONENT_BREAKDOWN.md for exact dimensions
- Check interaction patterns in UI_UX_DESIGN.md
- Validate color contrasts in DESIGN_TOKENS.md

---

## Color Palette Reference

### Agents (Purple)
- Primary: `#9D4EDD`
- Light: `#E0AAFF`
- Dark: `#5A189A`
- Badge background: `rgba(157, 78, 221, 0.2)`
- Hover shadow: `rgba(157, 78, 221, 0.15)`

### Skills (Blue)
- Primary: `#3A86FF`
- Light: `#90E0FF`
- Dark: `#0D47A1`
- Badge background: `rgba(58, 134, 255, 0.2)`
- Hover shadow: `rgba(58, 134, 255, 0.15)`

### MCPs (Green)
- Primary: `#06D6A0`
- Light: `#72DDF7`
- Dark: `#118B7A`
- Badge background: `rgba(6, 214, 160, 0.2)`
- Hover shadow: `rgba(6, 214, 160, 0.15)`

---

## Accessibility Features

### Keyboard Navigation
| Key | Action |
|-----|--------|
| Tab | Move to next interactive element |
| Shift+Tab | Move to previous element |
| Enter | Activate button, open modal |
| ESC | Close modal, close sidebar |
| Space | Toggle checkbox |
| Cmd+K (Mac) / Ctrl+K | Focus search |

### Screen Reader Support
- Semantic HTML (`<nav>`, `<main>`, `<article>`)
- ARIA labels for icon-only buttons
- Live regions for dynamic content
- Proper heading hierarchy

### Color Contrast
- Text on backgrounds: Minimum 4.5:1 (WCAG AA)
- Interactive elements: Minimum 3:1
- All category colors meet WCAG AAA (> 4.5:1)

### Motion
- Animations respect `prefers-reduced-motion`
- No auto-playing animations
- Smooth scroll behavior
- Clear focus indicators

---

## Performance Targets

- **Lighthouse Score:** > 90
- **First Contentful Paint:** < 1s
- **Time to Interactive:** < 2s
- **Bundle Size (gzipped):** < 100KB
- **Card Grid Virtualization:** 50+ items
- **Animation FPS:** 60 FPS minimum

---

## File Organization

```
tool-stack/
├── docs/
│   ├── README.md (this file)
│   ├── UI_UX_DESIGN.md (main specification)
│   ├── DESIGN_TOKENS.md (implementation values)
│   ├── COMPONENT_BREAKDOWN.md (detailed specs)
│   ├── PRODUCT_STRATEGY.md (product overview)
│   └── ACCESSIBILITY_GUIDE.md (a11y details)
│
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── ...
│   ├── hooks/
│   ├── utils/
│   └── styles/
│       └── tokens.css
│
└── design/
    ├── figma-export/
    ├── tokens/
    └── icons/
```

---

## Document Index

### By Purpose

**For Designers:**
- Start with UI_UX_DESIGN.md
- Reference DESIGN_TOKENS.md for exact values
- Use COMPONENT_BREAKDOWN.md for interaction details

**For Developers:**
- Start with DESIGN_TOKENS.md for implementation
- Use COMPONENT_BREAKDOWN.md for specifications
- Reference UI_UX_DESIGN.md for context

**For Product/Project Managers:**
- Start with PRODUCT_STRATEGY.md for context
- Use README.md for quick reference
- Share DESIGN_TOKENS.md for consistency

**For QA/Testing:**
- Use COMPONENT_BREAKDOWN.md for states
- Reference Accessibility checklist
- Validate against WCAG guidelines

### Document Sizes

| Document | Size | Focus |
|----------|------|-------|
| UI_UX_DESIGN.md | 30KB | Complete specification |
| DESIGN_TOKENS.md | 14KB | Implementation values |
| COMPONENT_BREAKDOWN.md | 20KB | Component specs |
| PRODUCT_STRATEGY.md | 30KB | Product overview |

---

## Version Control

**Document Version:** 1.0
**Date Created:** January 18, 2026
**Last Updated:** January 18, 2026
**Status:** Ready for Implementation

### Changelog
- v1.0: Initial design specification and documentation

---

## Design Principles

### 1. Simplicity First
Every element earns its place. Remove unnecessary complexity. Use negative space intentionally.

### 2. Clear Visual Hierarchy
Most important elements are most prominent. Use size, color, contrast, and position strategically.

### 3. Consistent Patterns
Repeated interactions feel familiar. Consistency builds confidence. Breaks feel intentional.

### 4. Functional Beauty
Form follows function. Visual appeal supports usability, never compromises it.

### 5. Inclusive Design
Accessible to everyone. Color isn't the only signal. Keyboard navigation is first-class.

### 6. Delightful Details
Subtle animations enhance interaction. Smooth transitions feel responsive. Micro-interactions reward users.

---

## Next Steps

1. **Review** this documentation with design and development teams
2. **Extract** design tokens and set up in codebase
3. **Create** component library using specifications
4. **Test** responsive design at all breakpoints
5. **Validate** accessibility compliance (WCAG AA)
6. **Implement** component by component using breakdown
7. **Polish** with animations and micro-interactions
8. **Ship** with confidence

---

## Questions & Support

For questions about:
- **Design system:** See UI_UX_DESIGN.md sections 1-5
- **Color values:** See DESIGN_TOKENS.md
- **Component specs:** See COMPONENT_BREAKDOWN.md
- **Accessibility:** See UI_UX_DESIGN.md section 10
- **Implementation:** See DESIGN_TOKENS.md with your framework
- **Responsive design:** See UI_UX_DESIGN.md section 9

---

## Related Resources

- **Figma Design File:** (to be provided with this spec)
- **Component Storybook:** (to be built during implementation)
- **Accessibility Audit:** (WCAG AA compliance checklist)
- **Performance Metrics:** (Lighthouse targets and optimization tips)

---

**This specification provides everything needed to build a beautiful, accessible, and performant Tool Stack Dashboard. Follow the guidelines, use the tokens, and refer to component specs for consistent, high-quality implementation.**

Version 1.0 | January 18, 2026
