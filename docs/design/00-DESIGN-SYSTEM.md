# AdultTube Design System
**Version:** 3.0 - ORIGINAL DESIGN  
**Created:** November 21, 2025  
**Philosophy:** User-Centric, Privacy-Focused, Discovery-Optimized

---

## DESIGN PHILOSOPHY

### Core Principles
1. **Privacy First** - User privacy is paramount
2. **Discovery Optimized** - Help users find content easily
3. **Personalization** - Tailored experience for each user
4. **Clean & Professional** - Modern, trustworthy appearance
5. **Performance** - Fast loading, smooth interactions

---

## COLOR PALETTE

### Primary Colors
```css
--accent-primary:    #22D3EE  /* Bright Cyan - Modern, unique, accessible */
--accent-hover:      #06B6D4  /* Darker cyan for hovers */
--accent-light:      #67E8F9  /* Light cyan for highlights */
--accent-dark:       #0891B2  /* Dark cyan for pressed states */
```

**Rationale:** Bright Cyan is unique in the industry, modern, accessible (WCAG AAA), and creates a tech-forward brand identity.

### Background Colors
```css
--bg-primary:        #0A0A0A  /* Near-black, easier on eyes than pure black */
--bg-secondary:      #141414  /* Slightly lighter for cards/sections */
--bg-elevated:       #1E1E1E  /* For modals, popovers */
--bg-hover:          #252525  /* Hover states */
```

### Text Colors
```css
--text-primary:      #FFFFFF  /* Main content */
--text-secondary:    #A8A8A8  /* Metadata, labels */
--text-muted:        #6B6B6B  /* Disabled, hints */
--text-link:         #22D3EE  /* Links use accent color */
```

### Semantic Colors
```css
--success:           #10B981  /* Success messages, confirmations */
--warning:           #F59E0B  /* Warnings, alerts */
--error:             #EF4444  /* Errors, destructive actions */
--info:              #3B82F6  /* Informational messages */
```

---

## TYPOGRAPHY

### Font Family
```css
--font-primary: 'Inter', system-ui, -apple-system, sans-serif;
--font-mono:    'JetBrains Mono', 'Courier New', monospace;
```

### Font Sizes
```css
--text-xs:    12px   /* Metadata, timestamps, badges */
--text-sm:    14px   /* Body text, video titles */
--text-base:  16px   /* Standard body */
--text-lg:    18px   /* Subheadings */
--text-xl:    20px   /* Section titles */
--text-2xl:   24px   /* Page titles */
--text-3xl:   30px   /* Hero sections */
--text-4xl:   36px   /* Large hero text */
```

### Font Weights
```css
--font-normal:   400  /* Body text */
--font-medium:   500  /* Emphasized text */
--font-semibold: 600  /* Subheadings */
--font-bold:     700  /* Headings */
```

### Line Heights
```css
--leading-tight:   1.25  /* Headings */
--leading-normal:  1.5   /* Body text */
--leading-relaxed: 1.75  /* Long-form content */
```

---

## SPACING SYSTEM

### Base Unit: 4px

```css
--space-1:   4px    /* Minimal spacing */
--space-2:   8px    /* Tight spacing */
--space-3:   12px   /* Small spacing */
--space-4:   16px   /* Standard spacing */
--space-5:   20px   /* Medium spacing */
--space-6:   24px   /* Large spacing */
--space-8:   32px   /* Extra large spacing */
--space-10:  40px   /* Section spacing */
--space-12:  48px   /* Major section spacing */
--space-16:  64px   /* Hero spacing */
```

---

## LAYOUT DIMENSIONS

### Header
```css
Height:              64px    /* Comfortable, not too large */
Max Width:           100%    /* Full width */
Padding Horizontal:  24px    /* Standard page padding */
Z-index:             50
Position:            fixed
Background:          rgba(10, 10, 10, 0.95)  /* Slight transparency */
Backdrop Filter:     blur(8px)  /* Frosted glass effect */
```

### Sidebar
```css
Width (Expanded):    260px   /* Comfortable for labels */
Width (Collapsed):   80px    /* Icon-only width */
Z-index:             40
Background:          var(--bg-primary)
Transition:          width 250ms ease-in-out

States:
- Desktop Default:   Expanded
- Mobile Default:    Hidden (hamburger menu)
- User Toggle:       Saved in localStorage
```

### Content Container
```css
Max Width:           1920px  /* Wide screens support */
Padding:             24px desktop, 16px mobile
Margin:              0 auto
Offset Top:          64px    /* Header height */
Offset Left:         260px (desktop with sidebar)
                     0px (mobile or sidebar collapsed)
```

### Grid System
```css
Mobile (<640px):     1-2 columns
Tablet (640-1024px): 2-3 columns
Desktop (1024-1440px): 3-4 columns
Large (1440-1920px):  4-5 columns
XL (>1920px):         5-6 columns

Gap:                 16px
```

---

## BORDER RADIUS

```css
--radius-sm:    4px    /* Small elements */
--radius-base:  8px    /* Standard (buttons, inputs) */
--radius-md:    12px   /* Cards, thumbnails */
--radius-lg:    16px   /* Large cards */
--radius-xl:    24px   /* Modals */
--radius-full:  9999px /* Pills, avatars */
```

---

## SHADOWS & ELEVATION

```css
--shadow-sm:  0 1px 2px rgba(0, 0, 0, 0.25);
--shadow-md:  0 4px 8px rgba(0, 0, 0, 0.35);
--shadow-lg:  0 10px 20px rgba(0, 0, 0, 0.45);
--shadow-xl:  0 20px 40px rgba(0, 0, 0, 0.55);

/* Accent shadows for interactive elements */
--shadow-accent: 0 0 0 3px rgba(34, 211, 238, 0.2);
```

---

## TRANSITIONS

```css
--transition-fast:   150ms ease-in-out;
--transition-base:   250ms ease-in-out;
--transition-slow:   350ms ease-in-out;

/* Common easing functions */
--ease-out-quad:    cubic-bezier(0.25, 0.46, 0.45, 0.94);
--ease-out-cubic:   cubic-bezier(0.22, 0.61, 0.36, 1);
```

---

## INTERACTION STATES

### Hover
- Background: Lighten by ~8%
- Transition: var(--transition-fast)
- Scale: 1.02 (subtle, only for cards)
- Cursor: pointer

### Active/Pressed
- Background: Lighten by ~12%
- Scale: 0.98
- Transition: var(--transition-fast)

### Focus
- Outline: var(--shadow-accent)
- Border: var(--accent-primary)

### Disabled
- Opacity: 0.5
- Cursor: not-allowed
- Pointer Events: none

---

## COMPONENT SPECIFICATIONS

### Buttons

**Primary Button:**
```css
Background:     var(--accent-primary)
Color:          #000000  /* Black text for contrast */
Padding:        12px 24px
Border Radius:  var(--radius-base)
Font Weight:    var(--font-semibold)
Hover:          var(--accent-hover)
```

**Secondary Button:**
```css
Background:     var(--bg-elevated)
Color:          var(--text-primary)
Border:         1px solid var(--bg-hover)
Padding:        12px 24px
Hover:          var(--bg-hover)
```

**Ghost Button:**
```css
Background:     transparent
Color:          var(--text-secondary)
Hover:          var(--bg-hover)
```

### Input Fields
```css
Height:         48px
Padding:        0 16px
Background:     var(--bg-secondary)
Border:         1px solid transparent
Border Radius:  var(--radius-base)
Font Size:      var(--text-base)

Focus:
  Border:       1px solid var(--accent-primary)
  Box Shadow:   var(--shadow-accent)
```

---

## ACCESSIBILITY

### Contrast Ratios
- Normal text: Minimum 7:1 (AAA)
- Large text: Minimum 4.5:1 (AAA)
- UI components: Minimum 3:1

### Focus Indicators
- Always visible
- High contrast
- Minimum 2px outline

### Motion
- Respect prefers-reduced-motion
- Provide alternatives to animations
- Keep animations subtle and functional

---

## RESPONSIVE BREAKPOINTS

```css
--breakpoint-sm:  640px   /* Mobile landscape */
--breakpoint-md:  768px   /* Tablet portrait */
--breakpoint-lg:  1024px  /* Tablet landscape / Small desktop */
--breakpoint-xl:  1280px  /* Desktop */
--breakpoint-2xl: 1536px  /* Large desktop */
```

---

## Z-INDEX SCALE

```css
--z-base:        0     /* Default */
--z-dropdown:    10    /* Dropdowns, popovers */
--z-sticky:      20    /* Sticky headers, footers */
--z-sidebar:     40    /* Sidebar */
--z-header:      50    /* Fixed header */
--z-modal:       100   /* Modals, dialogs */
--z-toast:       200   /* Notifications */
--z-tooltip:     300   /* Tooltips */
```

---

## NOTES

- All measurements use px for consistency
- CSS variables enable easy theming
- Design focuses on user experience over flashy visuals
- Privacy and security are built into every decision
- Performance is prioritized in all choices
