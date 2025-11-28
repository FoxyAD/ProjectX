# Profile Page Design
**Version:** 1.0  
**Created:** November 21, 2025  
**Purpose:** User Profile Display & Management

---

## OVERVIEW

The profile page displays user information, uploaded content, and activity. It supports both viewing (public profile) and editing (own profile) modes.

### Core Principles
- **Identity showcase** - Clear presentation of user identity
- **Content discovery** - Easy access to user's videos and playlists
- **Activity tracking** - Recent activity and statistics
- **Privacy controls** - Manage what's public vs private
- **Engagement metrics** - Views, subscribers, likes displayed

---

## LAYOUT STRUCTURE

### Page Layout
```
┌──────────────────────────────────────────────────┐
│ Header (64px fixed)                              │
├──────────────────────────────────────────────────┤
│ Sidebar │                                        │
│ (260px) │ Profile Header (Banner + Info)         │
│         │                                        │
│         ├────────────────────────────────────────┤
│         │ Tab Navigation                         │
│         ├────────────────────────────────────────┤
│         │                                        │
│         │ Tab Content (Videos/Playlists/etc)    │
│         │                                        │
│         │                                        │
└─────────┴────────────────────────────────────────┘
```

### Content Width
```
Max Width:            1280px
Padding:              0 24px (px-6)
Margin:               0 auto
Centered:             yes
```

---

## PROFILE HEADER

### Banner Section
```
Height:               200px (mobile: 120px)
Background:           Linear gradient
  From:               var(--accent-primary)
  To:                 var(--accent-dark)
  Direction:          to bottom right
Position:             relative
Overflow:             hidden

Pattern Overlay:
  Background:         Subtle diagonal lines (optional)
  Opacity:            0.1
```

### Profile Info Container
```
Position:             relative
Top:                  -60px (overlaps banner)
Padding:              0 32px (px-8)
Max Width:            1280px
Margin:               0 auto

Mobile:
  Top:                -40px
  Padding:            0 16px (px-4)
```

### Avatar
```
Size:                 120px × 120px (w-30 h-30)
Border:               4px solid var(--bg-primary)
Border Radius:        full (rounded-full)
Background:           var(--bg-secondary)
Position:             relative
Box Shadow:           var(--shadow-xl)

Mobile:
  Size:               80px × 80px (w-20 h-20)
  Border:             3px solid var(--bg-primary)

Upload Button (Own Profile):
  Position:           absolute bottom-0 right-0
  Size:               32px × 32px (w-8 h-8)
  Background:         var(--accent-primary)
  Border:             2px solid var(--bg-primary)
  Border Radius:      full
  Icon:               Camera (16px)
  Cursor:             pointer
  Hover:
    Background:       var(--accent-hover)
```

### User Info Section
```
Display:              flex
Justify:              space-between
Align Items:          start
Gap:                  24px (gap-6)
Margin Top:           16px (mt-4)

Mobile:
  Flex Direction:     column
  Align Items:        stretch
```

### Username & Verification
```
Display:              flex
Align Items:          center
Gap:                  8px (gap-2)

Username:
  Font Size:          32px (text-3xl)
  Font Weight:        700 (font-bold)
  Color:              var(--text-primary)
  
  Mobile:
    Font Size:        24px (text-2xl)

Verified Badge:
  Size:               24px (w-6 h-6)
  Color:              var(--accent-primary)
  Display:            Only if user is verified
```

### User Handle & Join Date
```
Display:              flex
Align Items:          center
Gap:                  12px (gap-3)
Margin Top:           4px (mt-1)
Font Size:            14px (text-sm)
Color:                var(--text-secondary)

Format:               "@username • Joined Nov 2025"
Separator:            " • " (bullet point)
```

### Bio
```
Max Width:            600px
Margin Top:           16px (mt-4)
Font Size:            15px (text-base)
Color:                var(--text-primary)
Line Height:          1.6
White Space:          pre-wrap

Max Lines:            3 (with "Show more" link if truncated)

Show More Link:
  Color:              var(--accent-primary)
  Hover Color:        var(--accent-hover)
  Cursor:             pointer
  Text Decoration:    none
  Hover Decoration:   underline
```

### Statistics Row
```
Display:              flex
Gap:                  32px (gap-8)
Margin Top:           20px (mt-5)

Mobile:
  Gap:                16px (gap-4)
  Justify:            space-around

Stat Item:
  Display:            flex
  Flex Direction:     column
  
  Number:
    Font Size:        24px (text-2xl)
    Font Weight:      700 (font-bold)
    Color:            var(--text-primary)
    
    Mobile:
      Font Size:      18px (text-lg)
  
  Label:
    Font Size:        13px (text-sm)
    Color:            var(--text-secondary)
    Margin Top:       4px (mt-1)

Stats Displayed:
  - Total Views
  - Subscribers (if applicable)
  - Videos Count
  - Playlists Count (if any)
```

### Action Buttons
```
Display:              flex
Gap:                  12px (gap-3)
Margin Top:           24px (mt-6)

Mobile:
  Flex Direction:     column
  Width:              100%

Edit Profile Button (Own Profile):
  Height:             40px (h-10)
  Padding:            0 24px (px-6)
  Background:         var(--accent-primary)
  Hover Background:   var(--accent-hover)
  Color:              #000000
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Border Radius:      8px (rounded-lg)
  Transition:         var(--transition-fast)
  
Subscribe Button (Other Profile):
  Height:             40px (h-10)
  Padding:            0 24px (px-6)
  Background:         var(--accent-primary)
  Hover Background:   var(--accent-hover)
  Color:              #000000
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Border Radius:      8px (rounded-lg)
  Display:            flex
  Align Items:        center
  Gap:                8px (gap-2)
  Icon:               Bell (16px)
  
  Subscribed State:
    Background:       var(--bg-secondary)
    Border:           1px solid var(--bg-hover)
    Color:            var(--text-primary)
    Text:             "Subscribed"
    Icon:             Bell with notification dot

Share Button:
  Height:             40px (h-10)
  Padding:            0 20px (px-5)
  Background:         var(--bg-secondary)
  Hover Background:   var(--bg-hover)
  Border:             1px solid var(--bg-hover)
  Color:              var(--text-primary)
  Icon:               Share2 (16px)
  Border Radius:      8px (rounded-lg)
```

---

## TAB NAVIGATION

### Tab Container
```
Border Bottom:        1px solid var(--bg-hover)
Margin Top:           32px (mt-8)
Sticky:               yes
Top:                  64px (var(--header-height))
Background:           var(--bg-primary)
Z-Index:              10
Padding:              0 32px (px-8)

Mobile:
  Padding:            0 16px (px-4)
  Overflow X:         auto
  Scroll Behavior:    smooth
```

### Tab List
```
Display:              flex
Gap:                  32px (gap-8)
Max Width:            1280px
Margin:               0 auto

Mobile:
  Gap:                24px (gap-6)
```

### Tab Item
```
Padding:              16px 0 (py-4)
Font Size:            15px (text-base)
Font Weight:          500 (font-medium)
Color:                var(--text-secondary)
Cursor:               pointer
Position:             relative
Transition:           var(--transition-fast)
White Space:          nowrap

Hover:
  Color:              var(--text-primary)

Active:
  Color:              var(--text-primary)
  
  Bottom Border:
    Position:         absolute bottom-0 left-0 right-0
    Height:           2px
    Background:       var(--accent-primary)
```

### Tabs
```
1. Overview (default)
2. Videos
3. Playlists
4. About
```

---

## TAB CONTENT

### Content Container
```
Padding:              32px 32px 64px (pt-8 px-8 pb-16)
Max Width:            1280px
Margin:               0 auto
Min Height:           400px

Mobile:
  Padding:            24px 16px 48px (pt-6 px-4 pb-12)
```

---

## OVERVIEW TAB

### Recent Activity Section
```
Margin Bottom:        48px (mb-12)

Section Title:
  Font Size:          20px (text-xl)
  Font Weight:        700 (font-bold)
  Margin Bottom:      16px (mb-4)

Activity List:
  Display:            flex
  Flex Direction:     column
  Gap:                16px (gap-4)
  
Activity Item:
  Display:            flex
  Gap:                16px (gap-4)
  Padding:            16px (p-4)
  Background:         var(--bg-secondary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Transition:         var(--transition-fast)
  
  Hover:
    Border Color:     var(--bg-elevated)
    
  Icon Container:
    Width:            40px (w-10)
    Height:           40px (h-10)
    Border Radius:    full
    Background:       var(--bg-primary)
    Display:          flex
    Align Items:      center
    Justify:          center
    Flex Shrink:      0
    
  Info:
    Flex:             1
    
    Action:
      Font Size:      15px (text-base)
      Color:          var(--text-primary)
      Margin Bottom:  4px (mb-1)
      
    Time:
      Font Size:      13px (text-sm)
      Color:          var(--text-muted)
```

### Featured Videos Section
```
Section Title:
  Font Size:          20px (text-xl)
  Font Weight:        700 (font-bold)
  Margin Bottom:      20px (mb-5)
  Display:            flex
  Justify:            space-between
  Align Items:        center
  
  View All Link:
    Font Size:        14px (text-sm)
    Color:            var(--accent-primary)
    Hover Color:      var(--accent-hover)
    Cursor:           pointer
    
Grid:
  Display:            grid
  Grid Columns:       4 (desktop), 3 (tablet), 2 (mobile)
  Gap:                16px (gap-4)
  
  Uses VideoCard component
```

---

## VIDEOS TAB

### Filter Bar
```
Display:              flex
Justify:              space-between
Align Items:          center
Margin Bottom:        24px (mb-6)
Padding:              16px (p-4)
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        8px (rounded-lg)

Sort Dropdown:
  Width:              200px
  Height:             40px (h-10)
  Padding:            0 12px (px-3)
  Background:         var(--bg-primary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      6px (rounded-md)
  Font Size:          14px (text-sm)
  Color:              var(--text-primary)
  
  Options:
    - Newest first
    - Oldest first
    - Most viewed
    - Most liked

View Toggle:
  Display:            flex
  Background:         var(--bg-primary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      6px (rounded-md)
  Padding:            4px
  
  Button:
    Width:            36px (w-9)
    Height:           32px (h-8)
    Display:          flex
    Align Items:      center
    Justify:          center
    Border Radius:    4px (rounded)
    Color:            var(--text-secondary)
    Cursor:           pointer
    Transition:       var(--transition-fast)
    
    Active:
      Background:     var(--bg-secondary)
      Color:          var(--text-primary)
```

### Videos Grid
```
Grid:
  Display:            grid
  Grid Columns:       4 (desktop), 3 (tablet), 2 (mobile)
  Gap:                16px (gap-4)
  
  Uses VideoCard component
  
Empty State:
  Display:            flex
  Flex Direction:     column
  Align Items:        center
  Justify:            center
  Padding:            64px 24px (py-16 px-6)
  
  Icon:
    Size:             64px (w-16 h-16)
    Color:            var(--text-muted)
    Margin Bottom:    16px (mb-4)
    
  Title:
    Font Size:        20px (text-xl)
    Font Weight:      600 (font-semibold)
    Color:            var(--text-primary)
    Margin Bottom:    8px (mb-2)
    
  Message:
    Font Size:        15px (text-base)
    Color:            var(--text-secondary)
    Text Align:       center
```

---

## PLAYLISTS TAB

### Playlists Grid
```
Display:              grid
Grid Columns:         3 (desktop), 2 (tablet), 1 (mobile)
Gap:                  24px (gap-6)

Playlist Card:
  Position:           relative
  Border Radius:      12px (rounded-xl)
  Overflow:           hidden
  Background:         var(--bg-secondary)
  Border:             1px solid var(--bg-hover)
  Transition:         var(--transition-fast)
  Cursor:             pointer
  
  Hover:
    Border Color:     var(--accent-primary)
    Transform:        translateY(-4px)
    Box Shadow:       var(--shadow-xl)
    
  Thumbnail:
    Aspect Ratio:     16:9
    Background:       var(--bg-elevated)
    Position:         relative
    
    Stack Indicator:
      Position:       absolute top-2 right-2
      Background:     rgba(0, 0, 0, 0.85)
      Padding:        6px 12px
      Border Radius:  6px (rounded-md)
      Font Size:      13px (text-sm)
      Font Weight:    600 (font-semibold)
      Color:          white
      Display:        flex
      Align Items:    center
      Gap:            6px
      Icon:           Stack (14px)
      
  Info:
    Padding:          16px (p-4)
    
    Title:
      Font Size:      16px (text-lg)
      Font Weight:    600 (font-semibold)
      Color:          var(--text-primary)
      Line Clamp:     2
      Margin Bottom:  8px (mb-2)
      
    Meta:
      Font Size:      13px (text-sm)
      Color:          var(--text-secondary)
      Display:        flex
      Gap:            8px (gap-2)
      
      Format:         "12 videos • Updated 2d ago"
```

---

## ABOUT TAB

### Info Section
```
Max Width:            800px
Margin:               0 auto

Section:
  Margin Bottom:      32px (mb-8)
  
  Title:
    Font Size:        18px (text-lg)
    Font Weight:      700 (font-bold)
    Margin Bottom:    12px (mb-3)
    Color:            var(--text-primary)
    
  Content:
    Font Size:        15px (text-base)
    Color:            var(--text-secondary)
    Line Height:      1.6
    
Info Items:
  1. Description
  2. Email (if public)
  3. Location (if set)
  4. Website (if set)
  5. Social Links (if any)
  6. Joined Date
  7. Total Views
  8. Total Videos

Link Style:
  Color:              var(--accent-primary)
  Hover Color:        var(--accent-hover)
  Text Decoration:    underline
```

---

## EDIT PROFILE MODAL

### Modal Container
```
(same as Auth Modal container specs from 03-AUTH-MODAL.md)

Width:                600px
Max Width:            calc(100vw - 32px)
```

### Form Sections

#### Avatar Upload
```
Display:              flex
Flex Direction:       column
Align Items:          center
Gap:                  16px (gap-4)
Margin Bottom:        32px (mb-8)

Avatar Preview:
  Size:               120px × 120px
  Border Radius:      full
  Border:             4px solid var(--bg-hover)
  
Upload Button:
  Height:             40px (h-10)
  Padding:            0 20px (px-5)
  Background:         var(--bg-secondary)
  Border:             1px dashed var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Font Size:          14px (text-sm)
  Display:            flex
  Align Items:        center
  Gap:                8px (gap-2)
  Cursor:             pointer
  
  Hover:
    Border Color:     var(--accent-primary)
    Color:            var(--accent-primary)
```

#### Form Fields
```
Username:
  Label:              "Username"
  Type:               text
  Min Length:         3
  Max Length:         20
  Pattern:            [a-zA-Z0-9_]+
  
Display Name:
  Label:              "Display Name"
  Type:               text
  Max Length:         50
  
Bio:
  Label:              "Bio"
  Type:               textarea
  Rows:               4
  Max Length:         500
  
Email:
  Label:              "Email"
  Type:               email
  Disabled:           true (cannot change here)
  
Location:
  Label:              "Location"
  Type:               text
  Max Length:         100
  
Website:
  Label:              "Website"
  Type:               url
  Placeholder:        "https://"
```

#### Save Buttons
```
Display:              flex
Gap:                  12px (gap-3)
Margin Top:           32px (mt-8)

Cancel:
  (standard secondary button)
  
Save:
  (standard primary button)
  Text:               "Save Changes"
```

---

## RESPONSIVE BREAKPOINTS

### Desktop (≥1024px)
```
- Full sidebar visible
- 4-column grid for videos
- 3-column grid for playlists
- Full profile header
```

### Tablet (768px - 1023px)
```
- Sidebar collapsible
- 3-column grid for videos
- 2-column grid for playlists
- Compact profile header
```

### Mobile (<768px)
```
- No sidebar (hamburger menu)
- 2-column grid for videos
- 1-column grid for playlists
- Mobile profile header
- Stacked action buttons
```

---

## AUTHENTICATION

### Own Profile
- Show "Edit Profile" button
- Show private videos
- Show draft videos
- Allow editing all fields

### Other User Profile
- Show "Subscribe" button
- Show only public videos
- Hide private information
- Read-only view

### Not Logged In
- No subscribe button
- Show public content only
- Prompt to sign in for interaction

---

## LOADING STATES

### Profile Header Skeleton
```
- Gradient banner animation
- Circular avatar skeleton
- Text line skeletons (3 lines)
- Button skeletons (2)
```

### Content Skeletons
```
- Use VideoCard skeletons for grids
- Use same pattern as other pages
- Maintain layout structure
```

---

**End of Profile Page Design Specification**
