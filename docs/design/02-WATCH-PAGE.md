# Watch Page Design Specification
**Component:** Watch Page (/watch/[id])  
**Version:** 3.0 - ORIGINAL DESIGN  
**Based on:** Binge-watching optimization, engagement focus

---

## LAYOUT STRUCTURE

```
┌────────────────────────────────────────────────────────────┐
│ HEADER (64px, fixed)                                       │
└────────────────────────────────────────────────────────────┘
┌──────────┬──────────────────────────────────┬──────────────┐
│ SIDEBAR  │  VIDEO PLAYER SECTION (65%)      │  RELATED     │
│ 260px    │                                  │  VIDEOS      │
│ (toggle) │  ┌────────────────────────────┐  │  (35%)       │
│          │  │                            │  │              │
│          │  │   SHAKA PLAYER             │  │  ┌────────┐  │
│          │  │   16:9 Aspect              │  │  │ Video1 │  │
│          │  │                            │  │  └────────┘  │
│          │  └────────────────────────────┘  │              │
│          │                                  │  ┌────────┐  │
│          │  Video Title (24px, bold)        │  │ Video2 │  │
│          │  Creator | 1.2M views | 2d ago   │  └────────┘  │
│          │                                  │              │
│          │  [Like] [Dislike] [Favorite]     │  ┌────────┐  │
│          │  [Share] [Report]                │  │ Video3 │  │
│          │                                  │  └────────┘  │
│          │  ──────────────────────────────  │  (sticky)    │
│          │                                  │              │
│          │  DESCRIPTION (collapsible)       │              │
│          │  ┌────────────────────────────┐  │              │
│          │  │ Show more...               │  │              │
│          │  └────────────────────────────┘  │              │
│          │                                  │              │
│          │  COMMENTS (future)               │              │
└──────────┴──────────────────────────────────┴──────────────┘
```

---

## DIMENSIONS

### Layout Split (Desktop)
```
Sidebar:              260px (or 80px collapsed)
Video Section:        75% of remaining width
Related Sidebar:      25% of remaining width
Gap:                  24px (gap-6)

Mobile/Tablet:
  Video Section:      100% width
  Related Videos:     Below player (grid layout)
```

### Video Player
```
Aspect Ratio:         16:9
Width:                100% of column
Max Height:           calc(100vh - 64px - 48px)
Background:           #000000
Border Radius:        0 (player itself, no rounding)
Container Radius:     12px (rounded-xl, outer container)
Overflow:             hidden
```

---

## VIDEO METADATA SECTION

### Video Title
```
Font Size:            24px (text-2xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Line Height:          1.3
Margin:               16px 0 (my-4)
```

### Creator & Stats Row
```
Display:              flex
Justify:              space-between
Align Items:          center
Margin Bottom:        16px (mb-4)
Padding Bottom:       16px (pb-4)
Border Bottom:        1px solid var(--bg-hover)

Creator Info:
  Display:            flex
  Gap:                12px (gap-3)
  Align Items:        center
  
  Avatar:
    Width:            40px (w-10)
    Height:           40px (h-10)
    Border Radius:    9999px (rounded-full)
    Background:       var(--bg-secondary)
    
  Name:
    Font Size:        14px (text-sm)
    Font Weight:      600 (font-semibold)
    Color:            var(--text-primary)
    
Stats:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  Format:             "1.2M views • 2 days ago"
```

---

## ACTION BUTTONS

### Button Container
```
Display:              flex
Gap:                  8px (gap-2)
Flex Wrap:            wrap
Margin Bottom:        24px (mb-6)
```

### Button Style
```
Height:               40px (h-10)
Padding:              0 20px (px-5)
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        8px (rounded-lg)
Font Size:            14px (text-sm)
Font Weight:          500 (font-medium)
Color:                var(--text-primary)
Transition:           var(--transition-fast)
Cursor:               pointer

Display:              flex
Align Items:          center
Gap:                  8px (gap-2)

Hover:
  Background:         var(--bg-hover)
  Border Color:       var(--accent-primary)
  
Active State:
  Background:         rgba(34, 211, 238, 0.15)
  Border Color:       var(--accent-primary)
  Color:              var(--accent-primary)

Icon:
  Size:               18px (w-4.5 h-4.5)
```

### Button Types
```
Like:     👍 icon + count
Dislike:  👎 icon only
Favorite: ❤️ icon (filled when active)
Share:    🔗 icon
Report:   ⚠️ icon
```

---

## DESCRIPTION SECTION

### Container
```
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        12px (rounded-xl)
Padding:              20px (p-5)
Margin Bottom:        24px (mb-6)
Transition:           var(--transition-base)

Hover:
  Border Color:       var(--bg-elevated)
```

### Content
```
Font Size:            14px (text-sm)
Color:                var(--text-secondary)
Line Height:          1.6 (leading-relaxed)
White Space:          pre-wrap

Collapsed:
  Max Height:         80px
  Overflow:           hidden
  Position:           relative
  
Expanded:
  Max Height:         none
```

### "Show more" Button
```
Font Size:            14px (text-sm)
Color:                var(--accent-primary)
Font Weight:          600 (font-semibold)
Margin Top:           12px (mt-3)
Cursor:               pointer
Background:           none
Border:               none
Padding:              0
Transition:           var(--transition-fast)

Hover:
  Color:              var(--accent-hover)
  Text Decoration:    underline
```

---

## RELATED VIDEOS SIDEBAR

### Container (Desktop)
```
Width:                25% of remaining space
Position:             sticky
Top:                  80px (64px header + 16px gap)
Max Height:           calc(100vh - 96px)
Overflow Y:           auto
Overflow X:           hidden

/* Custom scrollbar */
::-webkit-scrollbar:
  Width:              6px
::-webkit-scrollbar-track:
  Background:         var(--bg-primary)
::-webkit-scrollbar-thumb:
  Background:         var(--bg-hover)
  Border Radius:      3px
```

### Section Title
```
Font Size:            18px (text-lg)
Font Weight:          700 (font-bold)
Margin Bottom:        16px (mb-4)
Padding:              0 8px (px-2)
```

### Related Video Card (Compact)
```
Display:              flex
Gap:                  12px (gap-3)
Padding:              8px (p-2)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)

Hover:
  Background:         var(--bg-hover)

Thumbnail:
  Width:              168px
  Flex Shrink:        0
  Aspect Ratio:       16:9
  Border Radius:      8px (rounded-lg)
  Overflow:           hidden
  Background:         var(--bg-secondary)
  Position:           relative
  
  Duration Badge:
    Position:         absolute bottom-1 right-1
    Background:       rgba(0, 0, 0, 0.85)
    Padding:          2px 6px
    Border Radius:    4px
    Font Size:        11px
    Font Weight:      600
    
Info Section:
  Flex:               1
  Min Width:          0
  Display:            flex
  Flex Direction:     column
  Gap:                4px (gap-1)
  
  Title:
    Font Size:        14px (text-sm)
    Font Weight:      500 (font-medium)
    Color:            var(--text-primary)
    Line Clamp:       2
    Line Height:      1.3
    
  Creator:
    Font Size:        12px (text-xs)
    Color:            var(--text-secondary)
    
  Stats:
    Font Size:        12px (text-xs)
    Color:            var(--text-muted)
    Format:           "1.2M views • 2d ago"
```

### Mobile Layout (<1024px)
```
Related Videos:
  Width:              100%
  Position:           relative
  Top:                0
  Max Height:         none
  Margin Top:         32px (mt-8)
  
Grid:
  Display:            grid
  Columns:            2 (mobile), 3-4 (tablet)
  Gap:                16px (gap-4)
  
Cards:
  Use standard VideoCard (vertical layout)
```

---

## COMMENTS SECTION (Placeholder)

### Container
```
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        12px (rounded-xl)
Padding:              48px (p-12)
Text Align:           center
Margin Top:           32px (mt-8)
```

### Content
```
Icon:
  Size:               48px (w-12 h-12)
  Color:              var(--text-muted)
  Margin:             0 auto 16px
  
Message:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  Font Weight:        500 (font-medium)
```

---

## RESPONSIVE BEHAVIOR

### Desktop (>1024px)
- 65/35 split layout
- Related videos sticky sidebar
- Full action buttons visible

### Tablet (768-1024px)
- 100% width player
- Related videos below in grid (3-4 columns)
- Action buttons may wrap

### Mobile (<768px)
- 100% width player
- Related videos below in grid (2 columns)
- Action buttons compact
- Description initially collapsed

---

## LOADING STATES

### Player Loading
```
Background:           #000000
Display:              flex
Justify:              center
Align Items:          center
Aspect Ratio:         16:9

Spinner:
  Size:               48px
  Color:              var(--accent-primary)
  Animation:          spin 1s linear infinite
```

### Metadata Skeleton
```
Title:                Height 28px, width 80%
Stats:                Height 16px, width 40%
Buttons:              Height 40px, width 100px each
Description:          Height 80px, width 100%

Animation:            pulse 2s infinite
```

---

## INTERACTIONS

### Video Player
- Click to play/pause
- Keyboard controls (Space, Arrow keys)
- Volume control
- Fullscreen toggle
- Quality selector
- Playback speed

### Action Buttons
- Like/Dislike: Toggle state, update count
- Favorite: Add/remove from favorites
- Share: Copy link, social media share
- Report: Open report modal

### Related Videos
- Click to navigate (preserves scroll position)
- Autoplay next video option (user preference)
- Hover preview (future feature)

---

## ACCESSIBILITY

- Video player keyboard controls
- Screen reader descriptions
- ARIA labels for buttons
- Focus management
- Captions support
- Audio descriptions

---

## PERFORMANCE

- Lazy load related videos (below fold)
- Preload next video (user preference)
- Optimize thumbnail delivery
- Cache video metadata
- Debounce scroll events
