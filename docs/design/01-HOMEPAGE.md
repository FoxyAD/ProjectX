# Homepage Design Specification
**Component:** Homepage (/)  
**Version:** 3.0 - ORIGINAL DESIGN  
**Based on:** User-centric discovery patterns

---

## LAYOUT STRUCTURE

```
┌────────────────────────────────────────────────────────────┐
│ HEADER (64px, fixed, frosted glass)                       │
│ ☰ Logo | Search (center)        | Upload | Notifications │
└────────────────────────────────────────────────────────────┘
┌──────────┬─────────────────────────────────────────────────┐
│          │                                                 │
│ SIDEBAR  │  MAIN CONTENT (offset: 64px top, 260px left)   │
│ 260px    │                                                 │
│ (toggle) │  DISCOVERY SECTION                              │
│          │  ┌────────────────────────────────────────────┐ │
│ 🏠 Home  │  │ "Discover Content"                         │ │
│ 🔥 Trend │  │ Personalized recommendations               │ │
│ 🆕 New   │  └────────────────────────────────────────────┘ │
│ ⭐ Top   │                                                 │
│          │  QUICK FILTERS (horizontal pills)               │
│ 📁 Cat ▼ │  [All] [HD] [New] [Trending] [4K] → scroll→   │
│  Amateur │                                                 │
│  Pro     │  ────────────────────────────────────────────── │
│  HD      │  TRENDING NOW (section)                         │
│          │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐      │
│ 📚 Lib ▼ │  │Vid1 │ │Vid2 │ │Vid3 │ │Vid4 │ │Vid5 │      │
│  History │  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘      │
│  Favs    │                                                 │
│          │  ────────────────────────────────────────────── │
│ 👤 You ▼ │  NEW UPLOADS (section)                          │
│  Profile │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐      │
│  Upload  │  │Vid6 │ │Vid7 │ │Vid8 │ │Vid9 │ │Vid10│      │
│          │  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘      │
└──────────┴─────────────────────────────────────────────────┘
```

---

## DIMENSIONS

### Page Layout
```
Header Height:           64px (h-16)
Sidebar Width:           260px (expanded) / 80px (collapsed)
Main Content Offset:     
  - Top: 64px (pt-16)
  - Left: 260px (sidebar expanded, desktop)
  - Left: 0px (sidebar collapsed or mobile)

Content Padding:         24px desktop (px-6), 16px mobile (px-4)
Max Container Width:     1920px
```

### Discovery Section
```
Background:         linear-gradient(135deg, rgba(34,211,238,0.1), rgba(34,211,238,0.05))
Padding:            32px (p-8)
Border Radius:      16px (rounded-xl)
Margin Bottom:      32px (mb-8)

Title:
  Font Size:        24px (text-2xl)
  Font Weight:      700 (font-bold)
  Margin Bottom:    8px (mb-2)
  
Subtitle:
  Font Size:        14px (text-sm)
  Color:            var(--text-secondary)
```

### Quick Filters
```
Container:
  Display:          flex
  Gap:              8px (gap-2)
  Overflow X:       auto (horizontal scroll)
  Margin Bottom:    24px (mb-6)
  Padding Bottom:   8px (pb-2) for scrollbar
  
Filter Pill:
  Padding:          8px 20px (px-5 py-2)
  Border Radius:    9999px (rounded-full)
  Background:       var(--bg-secondary)
  Border:           1px solid transparent
  Font Size:        14px (text-sm)
  Font Weight:      500 (font-medium)
  Transition:       var(--transition-fast)
  Cursor:           pointer
  White Space:      nowrap
  
  Hover:
    Background:     var(--bg-hover)
    
  Active:
    Background:     var(--accent-primary)
    Color:          #000000
    Border:         1px solid var(--accent-primary)
```

### Content Sections
```
Section Spacing:        32px between sections (space-y-8)

Section Header:
  Display:              flex
  Justify:              space-between
  Align Items:          center
  Margin Bottom:        16px (mb-4)
  
  Title:
    Font Size:          20px (text-xl)
    Font Weight:        700 (font-bold)
    
  "View All" Link:
    Font Size:          14px (text-sm)
    Color:              var(--accent-primary)
    Font Weight:        500 (font-medium)
    Hover:              var(--accent-hover)
```

### Video Grid
```
Display:              grid
Columns:
  Mobile (<640px):    1-2 columns
  Tablet (640-1024):  2-3 columns
  Desktop (1024-1440): 3-4 columns
  Large (1440-1920):  4-5 columns
  XL (>1920px):       5-6 columns
  
Gap:                  16px (gap-4)
```

---

## VIDEO CARD SPECIFICATIONS

### Structure
```
┌─────────────────────────────────┐
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ │     THUMBNAIL               │ │ ← 16:9 aspect ratio
│ │     (Image)                 │ │   Border radius: 12px
│ │                             │ │
│ │  [HD]           12:34       │ │ ← Quality + Duration badges
│ └─────────────────────────────┘ │
│                                 │
│ Title (2 lines max, 14px)       │ ← Title below thumbnail
│ Creator • 1.2M views • 2d ago   │ ← Metadata (12px, secondary)
└─────────────────────────────────┘
```

### Card Specifications
```
Background:           transparent (NO background!)
Padding:              0
Border:               none
Border Radius:        none (only thumbnail has radius)
Transition:           var(--transition-fast)

Hover:
  Transform:          scale(1.02)
  Cursor:             pointer
```

### Thumbnail
```
Aspect Ratio:         16:9 (aspect-video)
Border Radius:        12px (rounded-xl)
Overflow:             hidden
Background:           var(--bg-secondary) (while loading)
Position:             relative

Image:
  Width:              100%
  Height:             100%
  Object Fit:         cover
  
Hover Overlay:
  Background:         rgba(0, 0, 0, 0.3)
  Transition:         var(--transition-fast)
```

### Quality Badge (top-left)
```
Position:             absolute top-2 left-2
Background:           var(--accent-primary)
Color:                #000000 (black text)
Padding:              4px 8px (px-2 py-1)
Border Radius:        6px (rounded-md)
Font Size:            11px (text-xs)
Font Weight:          700 (font-bold)
Text Transform:       uppercase
```

### Duration Badge (bottom-right)
```
Position:             absolute bottom-2 right-2
Background:           rgba(0, 0, 0, 0.85)
Color:                #FFFFFF
Padding:              4px 8px (px-2 py-1)
Border Radius:        6px (rounded-md)
Font Size:            12px (text-xs)
Font Weight:          600 (font-semibold)
```

### Title
```
Font Size:            14px (text-sm)
Font Weight:          500 (font-medium)
Color:                var(--text-primary)
Line Height:          1.4 (leading-snug)
Margin Top:           12px (mt-3)
Display:              -webkit-box
-webkit-line-clamp:   2 (max 2 lines)
-webkit-box-orient:   vertical
Overflow:             hidden

Hover:
  Color:              var(--accent-primary)
```

### Metadata
```
Font Size:            12px (text-xs)
Color:                var(--text-secondary)
Margin Top:           6px (mt-1.5)
Display:              flex
Gap:                  6px (gap-1.5)
Align Items:          center

Format:               "Creator • Views • Time ago"
Separator:            " • " (bullet)

Hover:
  Creator:            var(--accent-primary)
```

---

## LOADING STATES

### Skeleton Loader
```
Card:
  Background:         var(--bg-secondary)
  Border Radius:      12px (rounded-xl)
  Animation:          pulse 2s infinite
  
Thumbnail Skeleton:
  Aspect Ratio:       16:9
  Background:         var(--bg-hover)
  Border Radius:      12px
  
Title Skeleton:
  Height:             16px
  Width:              100%
  Background:         var(--bg-hover)
  Border Radius:      4px
  Margin Top:         12px
  
Metadata Skeleton:
  Height:             12px
  Width:              70%
  Background:         var(--bg-hover)
  Border Radius:      4px
  Margin Top:         8px
```

---

## EMPTY STATES

### No Content
```
Container:
  Padding:            64px (py-16)
  Text Align:         center
  
Icon:
  Size:               64px (w-16 h-16)
  Color:              var(--text-muted)
  Margin:             0 auto 16px
  
Message:
  Font Size:          16px (text-base)
  Color:              var(--text-secondary)
  
Action Button:
  Margin Top:         16px (mt-4)
```

---

## RESPONSIVE BEHAVIOR

### Desktop (>1024px)
- Sidebar visible (default expanded)
- 4-5 columns grid
- Discovery section full width

### Tablet (640-1024px)
- Sidebar collapsed by default (80px icons)
- 2-3 columns grid
- Discovery section full width

### Mobile (<640px)
- Sidebar hidden (hamburger menu)
- 1-2 columns grid
- Discovery section adjusted padding
- Quick filters full scroll

---

## INTERACTIONS

### Scroll Behavior
- Smooth scroll to top button (appears after 300px scroll)
- Infinite scroll pagination
- Load more on scroll threshold (80% of page)

### Filters
- Single selection (radio behavior)
- "All" clears all filters
- URL reflects filter state
- Smooth transition between filter states

### Video Cards
- Click anywhere on card → Navigate to watch page
- Hover shows subtle scale animation
- Thumbnail overlay on hover
- Creator name is clickable (separate from card)

---

## ACCESSIBILITY

- All interactive elements keyboard accessible
- Focus indicators visible
- ARIA labels for icons
- Alt text for thumbnails
- Skip to content link
- Screen reader announcements for filter changes

---

## PERFORMANCE

- Lazy load images (below fold)
- Virtual scrolling for large lists
- Debounced filter changes
- Optimized images (WebP with fallback)
- Prefetch next page on scroll
