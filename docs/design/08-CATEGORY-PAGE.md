# Category/Browse Page Design
**Version:** 1.0  
**Created:** November 21, 2025  
**Purpose:** Category Browsing & Video Discovery

---

## OVERVIEW

The category page allows users to browse videos within a specific category. It provides filtering, sorting, and easy navigation through content organized by topic.

### Core Principles
- **Clear organization** - Videos grouped by category
- **Easy filtering** - Quick access to preferred content
- **Visual hierarchy** - Category info prominent
- **Fast browsing** - Efficient grid layout
- **Responsive** - Works on all devices

---

## LAYOUT STRUCTURE

### Page Layout
```
┌──────────────────────────────────────────────────┐
│ Header (64px fixed)                              │
├──────────────────────────────────────────────────┤
│ Sidebar │ Category Header                        │
│ (260px) │                                        │
│         │ Subcategories/Tags                     │
│         │                                        │
│         │ Filter & Sort Bar                      │
│         │                                        │
│         │ Video Grid                             │
│         │                                        │
└─────────┴────────────────────────────────────────┘
```

### Content Container
```
Max Width:            1760px
Padding:              0 24px (px-6)
Margin:               0 auto
```

---

## CATEGORY HEADER

### Header Container
```
Padding:              32px 0 (py-8)
Border Bottom:        1px solid var(--bg-hover)
Margin Bottom:        24px (mb-6)
```

### Category Icon
```
Size:                 64px × 64px (w-16 h-16)
Background:           var(--bg-secondary)
Border:               2px solid var(--accent-primary)
Border Radius:        16px (rounded-2xl)
Display:              flex
Align Items:          center
Justify:              center
Margin Bottom:        16px (mb-4)
Box Shadow:           var(--shadow-md)

Icon:
  Size:               32px (w-8 h-8)
  Color:              var(--accent-primary)
```

### Category Title
```
Font Size:            32px (text-3xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        8px (mb-2)

Mobile:
  Font Size:          24px (text-2xl)
```

### Category Description
```
Font Size:            15px (text-base)
Color:                var(--text-secondary)
Line Height:          1.6
Max Width:            700px
Margin Bottom:        16px (mb-4)
```

### Category Stats
```
Display:              flex
Align Items:          center
Gap:                  16px (gap-4)
Font Size:            14px (text-sm)
Color:                var(--text-secondary)

Stat Item:
  Display:            flex
  Align Items:        center
  Gap:                6px (gap-1.5)
  
  Icon:
    Size:             16px (w-4 h-4)
    
Format Examples:
  - "1,234 videos"
  - "5.2M total views"
  - "Updated daily"
```

---

## SUBCATEGORIES/TAGS

### Container
```
Margin Bottom:        24px (mb-6)
Overflow X:           auto
Scroll Behavior:      smooth

Scrollbar:
  Display:            none (hide scrollbar)
```

### Tags List
```
Display:              flex
Gap:                  8px (gap-2)
Padding Bottom:       4px (pb-1)
```

### Tag Chip
```
Display:              inline-flex
Align Items:          center
Height:               36px (h-9)
Padding:              0 16px (px-4)
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Color:                var(--text-primary)
Font Size:            14px (text-sm)
Font Weight:          500 (font-medium)
Border Radius:        18px (rounded-2xl)
White Space:          nowrap
Cursor:               pointer
Transition:           var(--transition-fast)
User Select:          none

Hover:
  Background:         var(--bg-hover)
  Border Color:       var(--bg-elevated)
  
Active/Selected:
  Background:         rgba(var(--accent-primary-rgb), 0.1)
  Border Color:       var(--accent-primary)
  Color:              var(--accent-primary)
  Font Weight:        600 (font-semibold)
```

---

## FILTER & SORT BAR

### Bar Container
```
Display:              flex
Justify:              space-between
Align Items:          center
Padding:              16px 20px (py-4 px-5)
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        12px (rounded-xl)
Margin Bottom:        24px (mb-6)

Mobile:
  Flex Direction:     column
  Align Items:        stretch
  Gap:                12px (gap-3)
```

### Results Count
```
Font Size:            14px (text-sm)
Color:                var(--text-secondary)
Font Weight:          500 (font-medium)

Format:               "Showing 1,234 videos"
```

### Filter Group
```
Display:              flex
Gap:                  8px (gap-2)
Align Items:          center

Mobile:
  Flex Wrap:          wrap
```

### Filter Button
```
Height:               36px (h-9)
Padding:              0 16px (px-4)
Background:           var(--bg-primary)
Border:               1px solid var(--bg-hover)
Color:                var(--text-primary)
Font Size:            14px (text-sm)
Font Weight:          500 (font-medium)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
Display:              flex
Align Items:          center
Gap:                  6px (gap-1.5)

Hover:
  Background:         var(--bg-hover)
  
Active:
  Background:         rgba(var(--accent-primary-rgb), 0.1)
  Border Color:       var(--accent-primary)
  Color:              var(--accent-primary)

Icon:
  Size:               16px (w-4 h-4)
```

### Sort Dropdown
```
Width:                200px
Height:               36px (h-9)
Padding:              0 12px (px-3)
Background:           var(--bg-primary)
Border:               1px solid var(--bg-hover)
Border Radius:        8px (rounded-lg)
Font Size:            14px (text-sm)
Color:                var(--text-primary)
Cursor:               pointer
Appearance:           none
Background Image:     Chevron down icon
Background Position:  right 12px center
Background Repeat:    no-repeat
Transition:           var(--transition-fast)

Focus:
  Border Color:       var(--accent-primary)
  Outline:            none

Mobile:
  Width:              100%

Options:
  - Latest (default)
  - Most viewed
  - Highest rated
  - Duration (shortest)
  - Duration (longest)
```

---

## VIDEO GRID

### Grid Container
```
Display:              grid
Grid Template Columns:
  - Desktop (≥1536px): repeat(5, 1fr)
  - Large (≥1280px):   repeat(4, 1fr)
  - Medium (≥1024px):  repeat(3, 1fr)
  - Tablet (≥768px):   repeat(2, 1fr)
  - Mobile (<768px):   repeat(1, 1fr)
Gap:                  16px (gap-4)
Margin Bottom:        48px (mb-12)

Uses VideoCard component from design system
```

---

## PAGINATION

### Pagination Container
```
Display:              flex
Justify:              center
Align Items:          center
Gap:                  8px (gap-2)
Padding:              32px 0 (py-8)
```

### Page Button
```
Width:                40px (w-10)
Height:               40px (h-10)
Display:              flex
Align Items:          center
Justify:              center
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        8px (rounded-lg)
Font Size:            14px (text-sm)
Font Weight:          500 (font-medium)
Color:                var(--text-primary)
Cursor:               pointer
Transition:           var(--transition-fast)

Hover:
  Background:         var(--bg-hover)
  Border Color:       var(--bg-elevated)
  
Active/Current:
  Background:         var(--accent-primary)
  Border Color:       var(--accent-primary)
  Color:              #000000
  Font Weight:        600 (font-semibold)
  
Disabled:
  Opacity:            0.5
  Cursor:             not-allowed
```

### Prev/Next Buttons
```
(Same as Page Button)

Icon Only:            Arrow Left / Arrow Right
Size:                 16px (w-4 h-4)
```

### Ellipsis
```
Width:                40px (w-10)
Height:               40px (h-10)
Display:              flex
Align Items:          center
Justify:              center
Color:                var(--text-muted)
Font Size:            14px (text-sm)
Content:              "..."
```

---

## EMPTY STATE

### Empty Container
```
Display:              flex
Flex Direction:       column
Align Items:          center
Justify:              center
Padding:              64px 24px (py-16 px-6)
Text Align:           center
Min Height:           400px
```

### Empty Icon
```
Size:                 80px (w-20 h-20)
Color:                var(--text-muted)
Margin Bottom:        24px (mb-6)
```

### Empty Title
```
Font Size:            24px (text-2xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        12px (mb-3)
```

### Empty Message
```
Font Size:            15px (text-base)
Color:                var(--text-secondary)
Max Width:            500px
Margin:               0 auto 32px
Line Height:          1.6
```

### Empty Action Button
```
Height:               48px (h-12)
Padding:              0 32px (px-8)
Background:           var(--accent-primary)
Hover Background:     var(--accent-hover)
Color:                #000000
Font Size:            15px (text-base)
Font Weight:          600 (font-semibold)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
```

---

## LOADING STATES

### Skeleton Grid
```
Display:              grid
(Same grid settings as Video Grid)

Skeleton Card:
  Aspect Ratio:       16:9
  Background:         var(--bg-secondary)
  Border Radius:      12px (rounded-xl)
  Animation:          pulse
  
  Thumbnail:
    Width:            100%
    Aspect Ratio:     16:9
    Background:       var(--bg-hover)
    Border Radius:    12px (rounded-xl)
    Margin Bottom:    12px (mb-3)
    
  Title Lines:
    Height:           16px (h-4)
    Background:       var(--bg-hover)
    Border Radius:    4px (rounded)
    Margin Bottom:    8px (mb-2)
    
    Line 1 Width:     90%
    Line 2 Width:     70%
    
  Metadata Line:
    Height:           12px (h-3)
    Background:       var(--bg-hover)
    Border Radius:    4px (rounded)
    Width:            60%

Count:                12 skeleton cards initially
```

---

## FILTER MODAL (Mobile)

### Modal Container
```
Position:             fixed
Bottom:               0
Left:                 0
Right:                0
Background:           var(--bg-elevated)
Border Top Left:      16px (rounded-tl-2xl)
Border Top Right:     16px (rounded-tr-2xl)
Padding:              24px (p-6)
Max Height:           80vh
Overflow Y:           auto
Z-Index:              50
Box Shadow:           var(--shadow-2xl)

Animation:
  Entry:              slideInUp 300ms
  Exit:               slideOutDown 200ms
```

### Modal Header
```
Display:              flex
Justify:              space-between
Align Items:          center
Margin Bottom:        24px (mb-6)

Title:
  Font Size:          20px (text-xl)
  Font Weight:        700 (font-bold)
  
Close Button:
  Size:               32px (w-8 h-8)
  Display:            flex
  Align Items:        center
  Justify:            center
  Cursor:             pointer
  Color:              var(--text-secondary)
  Hover Color:        var(--text-primary)
```

### Filter Section
```
Margin Bottom:        24px (mb-6)

Section Title:
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Color:              var(--text-primary)
  Margin Bottom:      12px (mb-3)
  
Options:
  (Use checkbox/radio pattern from Search Results)
```

### Modal Actions
```
Display:              flex
Gap:                  12px (gap-3)
Padding Top:          24px (pt-6)
Border Top:           1px solid var(--bg-hover)

Clear All:
  Flex:               1
  Height:             48px (h-12)
  Background:         var(--bg-secondary)
  Hover Background:   var(--bg-hover)
  Border:             1px solid var(--bg-hover)
  
Apply:
  Flex:               1
  Height:             48px (h-12)
  Background:         var(--accent-primary)
  Hover Background:   var(--accent-hover)
  Color:              #000000
```

---

## BREADCRUMBS

### Breadcrumb Container
```
Display:              flex
Align Items:          center
Gap:                  8px (gap-2)
Margin Bottom:        16px (mb-4)
Font Size:            14px (text-sm)
```

### Breadcrumb Item
```
Color:                var(--text-secondary)
Text Decoration:      none
Transition:           var(--transition-fast)

Hover:
  Color:              var(--accent-primary)
  
Current:
  Color:              var(--text-primary)
  Font Weight:        500 (font-medium)
  Pointer Events:     none
```

### Breadcrumb Separator
```
Color:                var(--text-muted)
Font Size:            12px (text-xs)
Content:              "/"
```

---

## STICKY CATEGORY NAV (On Scroll)

### Sticky Container
```
Position:             sticky
Top:                  64px (var(--header-height))
Background:           var(--bg-primary)
Border Bottom:        1px solid var(--bg-hover)
Z-Index:              10
Padding:              12px 0 (py-3)
Transition:           var(--transition-fast)

Activated when scrolled past category header
```

### Compact Category Title
```
Font Size:            18px (text-lg)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Display:              flex
Align Items:          center
Gap:                  12px (gap-3)

Icon:
  Size:               24px (w-6 h-6)
  Color:              var(--accent-primary)
```

---

## RESPONSIVE BEHAVIOR

### Desktop (≥1536px)
- 5-column grid
- Full filters visible
- Sidebar visible

### Large (≥1280px)
- 4-column grid
- Compact filters
- Sidebar visible

### Medium (≥1024px)
- 3-column grid
- Compact filters
- Sidebar collapsible

### Tablet (≥768px)
- 2-column grid
- Filter modal
- Sidebar hidden

### Mobile (<768px)
- 1-column grid
- Filter modal (bottom sheet)
- Sidebar hidden
- Stacked layout

---

## ACCESSIBILITY

### Keyboard Navigation
```
Tab:                  Navigate through filters and cards
Enter/Space:          Activate filter, select video
Arrow keys:           Navigate grid
Home/End:             Jump to first/last
```

### ARIA Labels
```
Category header:      role="banner"
Filter bar:           role="region" aria-label="Filters"
Video grid:           role="feed"
Pagination:           role="navigation" aria-label="Pagination"
```

### Screen Reader
```
- Announce category name on load
- Announce filter changes
- Announce result count updates
- Clear focus management
```

---

## URL STRUCTURE

```
/category/[slug]
  ?sort=latest            (latest | views | rating | duration_asc | duration_desc)
  &quality=hd             (hd | sd | 4k)
  &duration=short         (short | medium | long)
  &page=1
```

---

## PERFORMANCE

### Optimization
- Lazy load images (intersection observer)
- Virtual scrolling for 500+ videos
- Prefetch next page
- Cache category data (10 minutes)
- Debounce filter changes (300ms)

### Loading Strategy
- Initial: 20 videos
- Per page: 20 videos
- Preload: Next page when 80% scrolled
- Max cached: 100 videos

---

**End of Category/Browse Page Design Specification**
