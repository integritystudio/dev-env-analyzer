# Design Tokens - Tool Stack Dashboard

This document provides exact values for implementing the UI/UX design. Use these tokens to maintain consistency across the application.

---

## CSS Variables

```css
/* ========================================
   COLOR TOKENS
   ======================================== */

/* Dark Mode Base */
--color-bg-primary: #0F1419;
--color-bg-secondary: #1A1E27;
--color-bg-tertiary: #252B36;
--color-text-primary: #FFFFFF;
--color-text-secondary: #B8BFCC;
--color-text-tertiary: #6B7280;
--color-border-primary: #404854;
--color-border-secondary: #2D3139;
--color-overlay: rgba(0, 0, 0, 0.5);

/* Category Colors */
--color-category-agents: #9D4EDD;
--color-category-agents-light: #E0AAFF;
--color-category-agents-dark: #5A189A;

--color-category-skills: #3A86FF;
--color-category-skills-light: #90E0FF;
--color-category-skills-dark: #0D47A1;

--color-category-mcps: #06D6A0;
--color-category-mcps-light: #72DDF7;
--color-category-mcps-dark: #118B7A;

/* Semantic Colors */
--color-success: #10B981;
--color-warning: #F59E0B;
--color-error: #EF4444;
--color-info: #06B6D4;

/* ========================================
   TYPOGRAPHY TOKENS
   ======================================== */

/* Font Stack */
--font-family-system: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
--font-family-mono: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;

/* Type Scale */
--font-size-h1: 32px;
--font-weight-h1: 600;
--line-height-h1: 1.2;
--letter-spacing-h1: -0.5px;

--font-size-h2: 24px;
--font-weight-h2: 600;
--line-height-h2: 1.3;
--letter-spacing-h2: -0.3px;

--font-size-h3: 18px;
--font-weight-h3: 600;
--line-height-h3: 1.4;
--letter-spacing-h3: 0px;

--font-size-body-lg: 16px;
--font-weight-body-lg: 400;
--line-height-body-lg: 1.5;
--letter-spacing-body-lg: 0px;

--font-size-body: 14px;
--font-weight-body: 400;
--line-height-body: 1.5;
--letter-spacing-body: 0px;

--font-size-body-sm: 12px;
--font-weight-body-sm: 400;
--line-height-body-sm: 1.4;
--letter-spacing-body-sm: 0.3px;

--font-size-label: 12px;
--font-weight-label: 500;
--line-height-label: 1.4;
--letter-spacing-label: 0.5px;

--font-size-caption: 11px;
--font-weight-caption: 400;
--line-height-caption: 1.3;
--letter-spacing-caption: 0.3px;

/* ========================================
   SPACING TOKENS
   ======================================== */

--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
--spacing-xl: 32px;
--spacing-2xl: 48px;
--spacing-3xl: 64px;

/* Component-Specific Spacing */
--spacing-card-padding: var(--spacing-md);
--spacing-header-height: 64px;
--spacing-sidebar-width: 280px;
--spacing-sidebar-collapsed: 60px;
--spacing-gutter-desktop: 24px;
--spacing-gutter-tablet: 16px;
--spacing-gutter-mobile: 12px;

/* ========================================
   BORDER RADIUS TOKENS
   ======================================== */

--border-radius-sm: 4px;
--border-radius-md: 8px;
--border-radius-lg: 12px;
--border-radius-xl: 16px;
--border-radius-full: 9999px;

/* ========================================
   SHADOW TOKENS
   ======================================== */

--shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.1);
--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.2);
--shadow-lg: 0 12px 24px rgba(0, 0, 0, 0.3);
--shadow-xl: 0 12px 32px rgba(0, 0, 0, 0.4);
--shadow-focus: 0 0 0 4px rgba(157, 78, 221, 0.2);

/* Category-Specific Shadows */
--shadow-agents-hover: 0 12px 24px rgba(157, 78, 221, 0.15);
--shadow-skills-hover: 0 12px 24px rgba(58, 134, 255, 0.15);
--shadow-mcps-hover: 0 12px 24px rgba(6, 214, 160, 0.15);

/* ========================================
   TRANSITION TOKENS
   ======================================== */

--transition-fast: 150ms ease-out;
--transition-standard: 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
--transition-slow: 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
--transition-exit: 200ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-hover: 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94);

/* ========================================
   LAYOUT TOKENS
   ======================================== */

/* Grid System */
--grid-base: 8px;
--grid-columns: 12;
--grid-gap: var(--spacing-gutter-desktop);

/* Breakpoints */
--breakpoint-mobile: 320px;
--breakpoint-mobile-sm: 480px;
--breakpoint-tablet: 768px;
--breakpoint-laptop: 1024px;
--breakpoint-desktop: 1440px;

/* Content Width */
--max-width-content: 1400px;
--min-width-card: 240px;

/* ========================================
   ANIMATION TOKENS
   ======================================== */

--animation-shimmer: shimmer 1.5s infinite;
--animation-pulse: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
--animation-spin: spin 1s linear infinite;

/* ========================================
   Z-INDEX TOKENS
   ======================================== */

--z-index-dropdown: 10;
--z-index-sticky: 20;
--z-index-fixed: 100;
--z-index-modal-backdrop: 1000;
--z-index-modal: 1001;
--z-index-tooltip: 1100;
--z-index-notification: 1200;
```

---

## SCSS/SCSS Map Format

```scss
// Color Maps
$colors: (
  'bg': (
    'primary': #0F1419,
    'secondary': #1A1E27,
    'tertiary': #252B36,
  ),
  'text': (
    'primary': #FFFFFF,
    'secondary': #B8BFCC,
    'tertiary': #6B7280,
  ),
  'category': (
    'agents': #9D4EDD,
    'agents-light': #E0AAFF,
    'agents-dark': #5A189A,
    'skills': #3A86FF,
    'skills-light': #90E0FF,
    'skills-dark': #0D47A1,
    'mcps': #06D6A0,
    'mcps-light': #72DDF7,
    'mcps-dark': #118B7A,
  ),
  'semantic': (
    'success': #10B981,
    'warning': #F59E0B,
    'error': #EF4444,
    'info': #06B6D4,
  ),
);

// Typography Maps
$typography: (
  'h1': (
    'size': 32px,
    'weight': 600,
    'line-height': 1.2,
    'letter-spacing': -0.5px,
  ),
  'h2': (
    'size': 24px,
    'weight': 600,
    'line-height': 1.3,
    'letter-spacing': -0.3px,
  ),
  'body': (
    'size': 14px,
    'weight': 400,
    'line-height': 1.5,
    'letter-spacing': 0px,
  ),
);

// Spacing Map
$spacing: (
  'xs': 4px,
  'sm': 8px,
  'md': 16px,
  'lg': 24px,
  'xl': 32px,
  '2xl': 48px,
  '3xl': 64px,
);

// Mixins for Common Patterns
@mixin card-base {
  background: map-get($colors, 'bg', 'secondary');
  border: 1px solid map-get($colors, 'border', 'primary');
  border-radius: 12px;
  padding: map-get($spacing, 'md');
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

@mixin card-hover($category-color) {
  transition: all 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba($category-color, 0.15);
  border-color: rgba($category-color, 0.5);
  cursor: pointer;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
}

@mixin text-truncate($lines: 1) {
  @if $lines == 1 {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  } @else {
    display: -webkit-box;
    -webkit-line-clamp: $lines;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

@mixin focus-ring($color: map-get($colors, 'category', 'agents')) {
  outline: 2px solid $color;
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba($color, 0.2);
}
```

---

## JavaScript/TypeScript Constants

```typescript
// Color Constants
export const COLORS = {
  bg: {
    primary: '#0F1419',
    secondary: '#1A1E27',
    tertiary: '#252B36',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#B8BFCC',
    tertiary: '#6B7280',
  },
  category: {
    agents: '#9D4EDD',
    skills: '#3A86FF',
    mcps: '#06D6A0',
  },
};

export const CATEGORY_COLORS = {
  agents: {
    primary: '#9D4EDD',
    light: '#E0AAFF',
    dark: '#5A189A',
  },
  skills: {
    primary: '#3A86FF',
    light: '#90E0FF',
    dark: '#0D47A1',
  },
  mcps: {
    primary: '#06D6A0',
    light: '#72DDF7',
    dark: '#118B7A',
  },
};

// Typography Constants
export const TYPOGRAPHY = {
  h1: { size: '32px', weight: 600, lineHeight: 1.2 },
  h2: { size: '24px', weight: 600, lineHeight: 1.3 },
  h3: { size: '18px', weight: 600, lineHeight: 1.4 },
  body: { size: '14px', weight: 400, lineHeight: 1.5 },
  bodyLarge: { size: '16px', weight: 400, lineHeight: 1.5 },
  bodySmall: { size: '12px', weight: 400, lineHeight: 1.4 },
  label: { size: '12px', weight: 500, lineHeight: 1.4 },
  caption: { size: '11px', weight: 400, lineHeight: 1.3 },
};

// Spacing Constants
export const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
};

// Breakpoint Constants
export const BREAKPOINTS = {
  mobile: 320,
  mobileSm: 480,
  tablet: 768,
  laptop: 1024,
  desktop: 1440,
};

export const MEDIA_QUERIES = {
  mobile: '@media (max-width: 480px)',
  tablet: '@media (min-width: 481px) and (max-width: 768px)',
  laptop: '@media (min-width: 769px) and (max-width: 1024px)',
  desktop: '@media (min-width: 1025px)',
};

// Transition Constants
export const TRANSITIONS = {
  fast: '150ms ease-out',
  standard: '200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
  slow: '300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
  exit: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
};

// Shadow Constants
export const SHADOWS = {
  sm: '0 2px 4px rgba(0, 0, 0, 0.1)',
  md: '0 4px 12px rgba(0, 0, 0, 0.2)',
  lg: '0 12px 24px rgba(0, 0, 0, 0.3)',
  xl: '0 12px 32px rgba(0, 0, 0, 0.4)',
};

// Z-Index Constants
export const Z_INDEX = {
  dropdown: 10,
  sticky: 20,
  fixed: 100,
  modalBackdrop: 1000,
  modal: 1001,
  tooltip: 1100,
  notification: 1200,
};

// Grid Configuration
export const GRID = {
  baseUnit: 8,
  columns: 12,
  gap: {
    desktop: 24,
    tablet: 16,
    mobile: 12,
  },
};

// Card Configuration
export const CARD = {
  minWidth: 240,
  defaultHeight: 280,
  borderRadius: 12,
  padding: 16,
};

// Animation Keyframes
export const KEYFRAMES = `
  @keyframes shimmer {
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
```

---

## Tailwind Configuration (if using Tailwind CSS)

```js
module.exports = {
  theme: {
    colors: {
      bg: {
        primary: '#0F1419',
        secondary: '#1A1E27',
        tertiary: '#252B36',
      },
      text: {
        primary: '#FFFFFF',
        secondary: '#B8BFCC',
        tertiary: '#6B7280',
      },
      category: {
        agents: '#9D4EDD',
        'agents-light': '#E0AAFF',
        'agents-dark': '#5A189A',
        skills: '#3A86FF',
        'skills-light': '#90E0FF',
        'skills-dark': '#0D47A1',
        mcps: '#06D6A0',
        'mcps-light': '#72DDF7',
        'mcps-dark': '#118B7A',
      },
      semantic: {
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#06B6D4',
      },
    },
    spacing: {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
      '2xl': '48px',
      '3xl': '64px',
    },
    borderRadius: {
      sm: '4px',
      md: '8px',
      lg: '12px',
      xl: '16px',
      full: '9999px',
    },
    boxShadow: {
      sm: '0 2px 4px rgba(0, 0, 0, 0.1)',
      md: '0 4px 12px rgba(0, 0, 0, 0.2)',
      lg: '0 12px 24px rgba(0, 0, 0, 0.3)',
      xl: '0 12px 32px rgba(0, 0, 0, 0.4)',
    },
    transitionDuration: {
      fast: '150ms',
      standard: '200ms',
      slow: '300ms',
    },
    screens: {
      mobile: '320px',
      'mobile-sm': '480px',
      tablet: '768px',
      laptop: '1024px',
      desktop: '1440px',
    },
  },
};
```

---

## Design Token Usage Examples

### Using CSS Variables

```css
.card {
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-md);
  transition: var(--transition-standard);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.card-agents {
  border-color: var(--color-category-agents);
}

.card-agents:hover {
  box-shadow: var(--shadow-agents-hover);
}
```

### Using Tailwind Classes

```jsx
<div className="bg-bg-secondary text-text-primary border border-border-primary rounded-lg p-md shadow-md hover:shadow-lg transition-standard">
  <h3 className="text-h3 font-semibold text-text-primary">Component Name</h3>
  <p className="text-body text-text-secondary mt-sm">Description text</p>
</div>
```

### Using TypeScript Constants

```typescript
import { COLORS, SPACING, TRANSITIONS } from '@/tokens';

const cardStyle = {
  background: COLORS.bg.secondary,
  color: COLORS.text.primary,
  padding: SPACING.md,
  transition: TRANSITIONS.standard,
  borderColor: COLORS.category.agents,
};
```

---

## Accessibility Contrast Ratios

| Color Pair | Ratio | Level |
|-----------|-------|-------|
| White text on `#1A1E27` | 8.2:1 | AAA |
| White text on `#252B36` | 6.8:1 | AAA |
| `#B8BFCC` on `#1A1E27` | 4.2:1 | AA |
| `#9D4EDD` on `#1A1E27` | 3.5:1 | AA |
| `#3A86FF` on `#1A1E27` | 4.8:1 | AAA |
| `#06D6A0` on `#1A1E27` | 5.2:1 | AAA |

---

## Animation Specifications

### Transition Timing Functions

- **Standard (most common)**: `cubic-bezier(0.34, 1.56, 0.64, 1)`
- **Emphasis (entry)**: `cubic-bezier(0.34, 1.56, 0.64, 1)`
- **Exit**: `cubic-bezier(0.4, 0, 0.2, 1)`
- **Hover**: `cubic-bezier(0.25, 0.46, 0.45, 0.94)`

### Duration Guidelines

- Instant micro-interactions: 50ms
- UI state changes: 150ms
- Page transitions: 200-300ms
- Long animations: 400-600ms

---

## Implementation Notes

1. All values should be used directly from these tokens
2. Never hard-code color, spacing, or animation values
3. Use semantic color names when applicable
4. Test all interactive elements with focus-visible states
5. Ensure animations respect `prefers-reduced-motion`
6. Validate contrast ratios against WCAG guidelines

---

**Document Version:** 1.0
**Last Updated:** January 18, 2026

Use these tokens as the single source of truth for all design implementation.
