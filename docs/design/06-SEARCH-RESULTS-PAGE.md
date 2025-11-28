# Search Results Page Design
**Version:** 1.0  
**Created:** November 21, 2025  
**Purpose:** Video Search & Discovery Interface

---

## OVERVIEW

The search results page displays videos matching user queries with powerful filtering and sorting options. It provides a clean, scannable interface optimized for content discovery.

### Core Principles
- **Fast scanning** - Easy to browse many results quickly
- **Powerful filters** - Narrow down results precisely
- **Clear relevance** - Best matches shown first
- **Persistent state** - Filters survive navigation
- **Progressive loading** - Load more as user scrolls

---

## LAYOUT STRUCTURE

### Page Layout
```
┌──────────────────────────────────────────────────┐
│ Header (64px fixed)                              │
├──────────────────────────────────────────────────┤
│ Sidebar │ Search Header                          │
│ (260px) │                                        │
│         │ Filters Bar                            │
│         │                                        │
│         │ Results Grid                           │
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

## SEARCH HEADER

### Header Container
```
Padding:              24px 0 (py-6)
Border Bottom:        1px solid var(--bg-hover)
Margin Bottom:        24px (mb-6)
```

### Query Display
```
Display:              flex
Align Items:          center
Gap:                  12px (gap-3)
Margin Bottom:        12px (mb-3)

Search Icon:
  Size:               20px (w-5 h-5)
  Color:              var(--text-secondary)
  
Query Text:
  Font Size:          24px (text-2xl)
  Font Weight:        700 (font-bold)
  Color:              var(--text-primary)
  
  Format:             "Results for: [query]"
  
  Query Highlight:
    Color:            var(--accent-primary)
```

### Results Count
```
Font Size:            14px (text-sm)
Color:                var(--text-secondary)
Margin Bottom:        16px (mb-4)

Format:               "About 1,234 results"
```

### Active Filters
```
Display:              flex
Flex Wrap:            wrap
Gap:                  8px (gap-2)

Filter Chip:
  Display:            inline-flex
  Align Items:        center
  Gap:                6px (gap-1.5)
  Height:             32px (h-8)
  Padding:            0 12px (px-3)
  Background:         rgba(var(--accent-primary-rgb), 0.1)
  Border:             1px solid rgba(var(--accent-primary-rgb), 0.3)
  Color:              var(--accent-primary)
  Border Radius:      9999px (rounded-full)
  Font Size:          13px (text-sm)
  Font Weight:        500 (font-medium)
  
  Remove Button:
    Size:             16px (w-4 h-4)
    Cursor:           pointer
    Opacity:          0.8
    Hover Opacity:    1
    Transition:       var(--transition-fast)

Clear All Button:
  Height:             32px (h-8)
  Padding:            0 12px (px-3)
  Background:         transparent
  Border:             1px solid var(--bg-hover)
  Color:              var(--text-secondary)
  Hover Color:        var(--text-primary)
  Border Radius:      9999px (rounded-full)
  Font Size:          13px (text-sm)
  Font Weight:        500 (font-medium)
  Transition:         var(--transition-fast)
```

---

## FILTERS & SORT BAR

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

### Filter Buttons Group
```
Display:              flex
Gap:                  8px (gap-2)
Flex Wrap:            wrap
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
Gap:                  8px (gap-2)

Hover:
  Background:         var(--bg-hover)
  Border Color:       var(--bg-elevated)
  
Active (has filters):
  Background:         rgba(var(--accent-primary-rgb), 0.1)
  Border Color:       var(--accent-primary)
  Color:              var(--accent-primary)

Icon:
  Size:               16px (w-4 h-4)
  
Badge (filter count):
  Size:               18px (w-4.5 h-4.5)
  Background:         var(--accent-primary)
  Color:              #000000
  Border Radius:      9999px (rounded-full)
  Font Size:          11px (text-xs)
  Font Weight:        700 (font-bold)
  Display:            flex
  Align Items:        center
  Justify:            center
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

Options:
  - Relevance (default)
  - Upload date (newest)
  - Upload date (oldest)
  - View count
  - Duration
```

---

## FILTER DROPDOWN

### Dropdown Container
```
Position:             absolute
Top:                  100%
Left:                 0
Margin Top:           8px (mt-2)
Min Width:            280px
Max Height:           400px
Overflow Y:           auto
Background:           var(--bg-elevated)
Border:               1px solid var(--bg-hover)
Border Radius:        12px (rounded-xl)
Box Shadow:           var(--shadow-xl)
Padding:              16px (p-4)
Z-Index:              50

Animation:
  Entry:              fadeIn + scaleIn 200ms
  Exit:               fadeOut + scaleOut 150ms
```

### Filter Section
```
Margin Bottom:        20px (mb-5)

Section Title:
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Color:              var(--text-primary)
  Margin Bottom:      12px (mb-3)
```

### Checkbox Option
```
Display:              flex
Align Items:          center
Gap:                  10px (gap-2.5)
Padding:              8px (p-2)
Border Radius:        6px (rounded-md)
Cursor:               pointer
Transition:           var(--transition-fast)

Hover:
  Background:         var(--bg-secondary)

Checkbox:
  Width:              18px (w-4.5)
  Height:             18px (h-4.5)
  Border:             2px solid var(--bg-hover)
  Border Radius:      4px (rounded)
  Background:         transparent
  Cursor:             pointer
  Transition:         var(--transition-fast)
  
  Checked:
    Background:       var(--accent-primary)
    Border Color:     var(--accent-primary)
    
    Check Icon:
      Size:           12px
      Color:          #000000

Label:
  Font Size:          14px (text-sm)
  Color:              var(--text-primary)
  Cursor:             pointer
  User Select:        none
  Flex:               1
  
Count (optional):
  Font Size:          13px (text-xs)
  Color:              var(--text-muted)
```

### Duration Filter
```
Options:
  - Under 4 minutes
  - 4-20 minutes
  - Over 20 minutes
```

### Upload Date Filter
```
Options:
  - Last hour
  - Today
  - This week
  - This month
  - This year
```

### Category Filter
```
Options:
  - All categories (default)
  - Educational
  - Entertainment
  - Gaming
  - Music
  - Sports
  - Technology
  - Vlog
  - Other
```

### Quality Filter
```
Options:
  - All qualities (default)
  - 4K
  - HD (1080p)
  - HD (720p)
  - SD (480p)
```

### Filter Actions
```
Display:              flex
Gap:                  8px (gap-2)
Padding Top:          16px (pt-4)
Border Top:           1px solid var(--bg-hover)
Margin Top:           16px (mt-4)

Apply Button:
  Flex:               1
  Height:             36px (h-9)
  Background:         var(--accent-primary)
  Hover Background:   var(--accent-hover)
  Color:              #000000
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Border Radius:      6px (rounded-md)
  Cursor:             pointer
  Transition:         var(--transition-fast)

Reset Button:
  Flex:               1
  Height:             36px (h-9)
  Background:         transparent
  Border:             1px solid var(--bg-hover)
  Color:              var(--text-secondary)
  Hover Color:        var(--text-primary)
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Border Radius:      6px (rounded-md)
  Cursor:             pointer
  Transition:         var(--transition-fast)
```

---

## RESULTS GRID

### Grid Container
```
Display:              grid
Grid Columns:         
  - Desktop (≥1536px): 5 columns
  - Large (≥1280px):   4 columns
  - Medium (≥1024px):  3 columns
  - Tablet (≥768px):   2 columns
  - Mobile (<768px):   1 column
Gap:                  16px (gap-4)
Margin Bottom:        48px (mb-12)

Uses VideoCard component from design system
```

### Load More Container
```
Display:              flex
Justify:              center
Padding:              32px 0 (py-8)
```

### Load More Button
```
Height:               48px (h-12)
Padding:              0 32px (px-8)
Background:           var(--bg-secondary)
Hover Background:     var(--bg-hover)
Border:               1px solid var(--bg-hover)
Color:                var(--text-primary)
Font Size:            15px (text-base)
Font Weight:          600 (font-semibold)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
Display:              flex
Align Items:          center
Gap:                  8px (gap-2)

Loading State:
  Icon:               Spinner animation
  Text:               "Loading more..."
  Opacity:            0.7
  Cursor:             not-allowed
```

---

## EMPTY STATES

### No Results Container
```
Display:              flex
Flex Direction:       column
Align Items:          center
Justify:              center
Padding:              64px 24px (py-16 px-6)
Text Align:           center
```

### No Results Icon
```
Size:                 80px (w-20 h-20)
Color:                var(--text-muted)
Margin Bottom:        24px (mb-6)
```

### No Results Title
```
Font Size:            24px (text-2xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        12px (mb-3)
Text:                 "No results found"
```

### No Results Message
```
Font Size:            15px (text-base)
Color:                var(--text-secondary)
Max Width:            500px
Margin:               0 auto 32px
Line Height:          1.6

Text:                 "Try different keywords or remove some filters"
```

### No Results Suggestions
```
Display:              flex
Flex Direction:       column
Gap:                  8px (gap-2)
Align Items:          center

Suggestion:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  
  Bullet:
    Content:          "•"
    Color:            var(--accent-primary)
    Margin Right:     8px

Suggestions:
  - Try more general keywords
  - Check spelling
  - Remove some filters
  - Browse by category
```

---

## LOADING STATES

### Skeleton Grid
```
Display:              grid
(same grid settings as results grid)

Skeleton Card:
  Uses VideoCard skeleton from design system
  Count:              12 cards initially
```

### Inline Loading
```
Display when loading more results:

Spinner:
  Size:               32px (w-8 h-8)
  Color:              var(--accent-primary)
  Animation:          spin
  Margin:             0 auto
```

---

## SEARCH SUGGESTIONS

### Suggestion Container (if query has typo)
```
Padding:              16px 20px (py-4 px-5)
Background:           rgba(var(--accent-primary-rgb), 0.05)
Border:               1px solid rgba(var(--accent-primary-rgb), 0.2)
Border Radius:        8px (rounded-lg)
Margin Bottom:        24px (mb-6)
Display:              flex
Align Items:          center
Gap:                  12px (gap-3)

Icon:
  Size:               20px (w-5 h-5)
  Color:              var(--accent-primary)
  
Text:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  
  Suggestion Link:
    Color:            var(--accent-primary)
    Font Weight:      600 (font-semibold)
    Text Decoration:  underline
    Cursor:           pointer
    
Format:               "Showing results for [corrected]. Search instead for [original]"
```

---

## RELATED SEARCHES

### Container
```
Margin Top:           48px (mt-12)
Padding Top:          32px (pt-8)
Border Top:           1px solid var(--bg-hover)
```

### Title
```
Font Size:            18px (text-lg)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        16px (mb-4)
```

### Tags Container
```
Display:              flex
Flex Wrap:            wrap
Gap:                  12px (gap-3)
```

### Related Tag
```
Display:              inline-flex
Align Items:          center
Height:               36px (h-9)
Padding:              0 16px (px-4)
Background:           var(--bg-secondary)
Hover Background:     var(--bg-hover)
Border:               1px solid var(--bg-hover)
Color:                var(--text-primary)
Font Size:            14px (text-sm)
Font Weight:          500 (font-medium)
Border Radius:        18px (rounded-2xl)
Cursor:               pointer
Transition:           var(--transition-fast)
Text Decoration:      none

Hover:
  Border Color:       var(--accent-primary)
  Color:              var(--accent-primary)
```

---

## RESPONSIVE BEHAVIOR

### Desktop (≥1536px)
- 5-column grid
- All filters visible
- Side-by-side sort/filter

### Large (≥1280px)
- 4-column grid
- Compact filters
- Side-by-side sort/filter

### Medium (≥1024px)
- 3-column grid
- Dropdown filters
- Side-by-side sort/filter

### Tablet (≥768px)
- 2-column grid
- Dropdown filters
- Stacked sort/filter

### Mobile (<768px)
- 1-column grid
- Bottom sheet filters
- Stacked layout
- Sticky sort bar

---

## URL PARAMETERS

Search state persisted in URL:

```
/search?q=keyword
  &duration=short        (short | medium | long)
  &uploadDate=today      (hour | today | week | month | year)
  &category=gaming       
  &quality=hd            (4k | hd | sd)
  &sort=relevance        (relevance | date_desc | date_asc | views | duration)
  &page=1
```

---

## ACCESSIBILITY

### Keyboard Navigation
```
Tab:                  Navigate filters and results
Enter/Space:          Toggle filter, select result
Escape:               Close filter dropdown
Arrow keys:           Navigate through results
```

### ARIA Labels
```
Search header:        aria-label="Search results"
Filter button:        aria-expanded="true|false"
Filter dropdown:      role="dialog"
Results grid:         role="feed"
Result card:          role="article"
Load more:            aria-label="Load more results"
```

### Screen Reader
```
- Announce result count on load
- Announce filter changes
- Announce loading states
- Clear focus management
```

---

## PERFORMANCE

### Optimization
- Virtual scrolling for 1000+ results
- Lazy load images
- Debounce filter changes (300ms)
- Cache results (5 minutes)
- Prefetch next page

### Loading Strategy
- Initial: 20 results
- Load more: 20 results per page
- Max cached: 100 results
- Auto-load on scroll (80% threshold)

---

**End of Search Results Page Design Specification**
