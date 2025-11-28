# Upload Page Design
**Version:** 1.0  
**Created:** November 21, 2025  
**Purpose:** Video Upload & Publishing Interface

---

## OVERVIEW

The upload page provides a streamlined interface for users to upload, configure, and publish videos. It supports drag-and-drop, shows real-time upload progress, and guides users through video configuration.

### Core Principles
- **Simple workflow** - Clear steps from upload to publish
- **Visual feedback** - Real-time progress and status updates
- **Validation** - File type, size, and content validation
- **Guidance** - Helper text and examples throughout
- **Error recovery** - Clear error messages and retry options

---

## LAYOUT STRUCTURE

### Page Layout
```
┌──────────────────────────────────────────────────┐
│ Header (64px fixed)                              │
├──────────────────────────────────────────────────┤
│ Sidebar │                                        │
│ (260px) │ Upload Container                       │
│         │                                        │
│         │  [Upload Zone / Form]                  │
│         │                                        │
│         │                                        │
└─────────┴────────────────────────────────────────┘
```

### Content Container
```
Max Width:            900px
Padding:              32px (p-8)
Margin:               0 auto
Min Height:           calc(100vh - 64px)
Background:           var(--bg-primary)
```

---

## UPLOAD STATES

The upload page has 4 main states:
1. **Initial** - Drag & drop / select file
2. **Uploading** - Progress indicator
3. **Processing** - Server processing video
4. **Form** - Configure video details
5. **Publishing** - Final publish step
6. **Success** - Upload complete

---

## STATE 1: INITIAL (Drag & Drop)

### Upload Zone
```
Width:                100%
Min Height:           400px
Border:               2px dashed var(--bg-hover)
Border Radius:        16px (rounded-2xl)
Background:           var(--bg-secondary)
Display:              flex
Flex Direction:       column
Align Items:          center
Justify:              center
Padding:              48px 32px (py-12 px-8)
Cursor:               pointer
Transition:           var(--transition-fast)

Hover:
  Border Color:       var(--accent-primary)
  Background:         var(--bg-hover)
  
Dragging Over:
  Border Color:       var(--accent-primary)
  Border Style:       solid
  Background:         rgba(var(--accent-primary-rgb), 0.05)
  Transform:          scale(1.01)
```

### Upload Icon
```
Size:                 64px × 64px (w-16 h-16)
Color:                var(--accent-primary)
Margin Bottom:        24px (mb-6)
Animation:            Subtle bounce on hover
```

### Title
```
Font Size:            24px (text-2xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        12px (mb-3)
Text:                 "Drag and drop video files to upload"
```

### Subtitle
```
Font Size:            15px (text-base)
Color:                var(--text-secondary)
Margin Bottom:        24px (mb-6)
Text Align:           center
Max Width:            500px
Line Height:          1.6
Text:                 "Your videos will be private until you publish them."
```

### Select File Button
```
Height:               48px (h-12)
Padding:              0 32px (px-8)
Background:           var(--accent-primary)
Hover Background:     var(--accent-hover)
Color:                #000000
Font Size:            15px (text-base)
Font Weight:          600 (font-semibold)
Border Radius:        8px (rounded-lg)
Transition:           var(--transition-fast)
Text:                 "Select Files"
Cursor:               pointer
```

### File Requirements
```
Margin Top:           32px (mt-8)
Padding:              20px (p-5)
Background:           rgba(var(--accent-primary-rgb), 0.05)
Border:               1px solid rgba(var(--accent-primary-rgb), 0.2)
Border Radius:        8px (rounded-lg)
Max Width:            600px

Title:
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Color:              var(--text-primary)
  Margin Bottom:      12px (mb-3)
  
List:
  Font Size:          13px (text-sm)
  Color:              var(--text-secondary)
  Line Height:        1.8
  List Style:         none
  
  Item:
    Display:          flex
    Align Items:      center
    Gap:              8px (gap-2)
    
    Icon:
      Size:           16px (w-4 h-4)
      Color:          var(--accent-primary)

Requirements:
  - File types: MP4, MOV, AVI, MKV, WebM
  - Max file size: 10GB
  - Max duration: 60 minutes
  - Recommended: MP4 (H.264 + AAC)
```

---

## STATE 2: UPLOADING

### Upload Progress Card
```
Width:                100%
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        16px (rounded-2xl)
Padding:              32px (p-8)

File Info Section:
  Display:            flex
  Align Items:        center
  Gap:                16px (gap-4)
  Margin Bottom:      24px (mb-6)
  
  Icon:
    Size:             48px (w-12 h-12)
    Background:       var(--bg-primary)
    Border Radius:    8px (rounded-lg)
    Display:          flex
    Align Items:      center
    Justify:          center
    Color:            var(--accent-primary)
    
  Details:
    Flex:             1
    
    File Name:
      Font Size:      16px (text-lg)
      Font Weight:    600 (font-semibold)
      Color:          var(--text-primary)
      Margin Bottom:  4px (mb-1)
      
    File Size:
      Font Size:      14px (text-sm)
      Color:          var(--text-secondary)
```

### Progress Bar
```
Width:                100%
Height:               8px (h-2)
Background:           var(--bg-primary)
Border Radius:        9999px (rounded-full)
Overflow:             hidden
Margin Bottom:        16px (mb-4)

Progress Fill:
  Height:             100%
  Background:         var(--accent-primary)
  Border Radius:      9999px (rounded-full)
  Transition:         width 0.3s ease
  
  Animation:
    Gradient shift for indeterminate state
```

### Progress Info
```
Display:              flex
Justify:              space-between
Align Items:          center
Margin Bottom:        24px (mb-6)

Percentage:
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Color:              var(--accent-primary)
  
Speed & Time:
  Font Size:          13px (text-sm)
  Color:              var(--text-secondary)
  Format:             "2.4 MB/s • 30 seconds remaining"
```

### Cancel Button
```
Width:                auto
Height:               40px (h-10)
Padding:              0 20px (px-5)
Background:           var(--bg-hover)
Hover Background:     var(--bg-elevated)
Border:               1px solid var(--bg-elevated)
Color:                var(--text-primary)
Font Size:            14px (text-sm)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
```

---

## STATE 3: PROCESSING

### Processing Card
```
(same container as Upload Progress Card)

Processing Animation:
  Display:            flex
  Flex Direction:     column
  Align Items:        center
  Padding:            48px 32px (py-12 px-8)
  
  Spinner:
    Size:             64px (w-16 h-16)
    Color:            var(--accent-primary)
    Animation:        spin 1s linear infinite
    Margin Bottom:    24px (mb-6)
    
  Title:
    Font Size:        20px (text-xl)
    Font Weight:      600 (font-semibold)
    Color:            var(--text-primary)
    Margin Bottom:    8px (mb-2)
    Text:             "Processing your video..."
    
  Description:
    Font Size:        14px (text-sm)
    Color:            var(--text-secondary)
    Text Align:       center
    Max Width:        400px
    Text:             "This may take a few minutes. Don't close this page."
```

---

## STATE 4: FORM (Video Details)

### Form Container
```
Width:                100%
Background:           transparent
Display:              flex
Flex Direction:       column
Gap:                  24px (gap-6)
```

### Video Preview Section
```
Width:                100%
Aspect Ratio:         16:9
Background:           #000000
Border Radius:        12px (rounded-xl)
Overflow:             hidden
Position:             relative
Margin Bottom:        32px (mb-8)

Video Element:
  Width:              100%
  Height:             100%
  Object Fit:         contain
  
Controls:
  Display:            native browser controls
```

### Form Section
```
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        12px (rounded-xl)
Padding:              24px (p-6)
```

### Section Title
```
Font Size:            18px (text-lg)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        20px (mb-5)
```

### Form Fields

#### Title Field
```
Label:
  Font Size:          14px (text-sm)
  Font Weight:        500 (font-medium)
  Color:              var(--text-primary)
  Margin Bottom:      8px (mb-2)
  Display:            block
  
Input:
  Width:              100%
  Height:             48px (h-12)
  Padding:            0 16px (px-4)
  Background:         var(--bg-primary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Font Size:          15px (text-base)
  Color:              var(--text-primary)
  Transition:         var(--transition-fast)
  
  Focus:
    Border Color:     var(--accent-primary)
    Outline:          none
    
  Placeholder:        "Add a title that describes your video"
  
Character Counter:
  Font Size:          12px (text-xs)
  Color:              var(--text-muted)
  Margin Top:         6px (mt-1.5)
  Text Align:         right
  Format:             "45 / 100"
```

#### Description Field
```
Label:              (same as Title)

Textarea:
  Width:              100%
  Min Height:         120px
  Padding:            12px 16px (py-3 px-4)
  Background:         var(--bg-primary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Font Size:          15px (text-base)
  Color:              var(--text-primary)
  Line Height:        1.6
  Resize:             vertical
  Font Family:        inherit
  Transition:         var(--transition-fast)
  
  Focus:
    Border Color:     var(--accent-primary)
    Outline:          none
    
  Placeholder:        "Tell viewers about your video"
  
Character Counter:
  (same as Title)
  Format:             "250 / 5000"
```

#### Thumbnail Selection
```
Label:              "Thumbnail"

Grid:
  Display:            grid
  Grid Columns:       4
  Gap:                12px (gap-3)
  Margin Top:         12px (mt-3)
  
Thumbnail Option:
  Aspect Ratio:       16:9
  Border:             2px solid transparent
  Border Radius:      8px (rounded-lg)
  Overflow:           hidden
  Cursor:             pointer
  Transition:         var(--transition-fast)
  Position:           relative
  
  Hover:
    Border Color:     var(--accent-primary)
    Transform:        scale(1.05)
    
  Selected:
    Border Color:     var(--accent-primary)
    Box Shadow:       var(--shadow-accent)
    
    Check Mark:
      Position:       absolute top-2 right-2
      Size:           24px (w-6 h-6)
      Background:     var(--accent-primary)
      Color:          #000000
      Border Radius:  9999px (rounded-full)
      Display:        flex
      Align Items:    center
      Justify:        center
      
  Image:
    Width:            100%
    Height:           100%
    Object Fit:       cover

Upload Custom Button:
  Display:            flex
  Flex Direction:     column
  Align Items:        center
  Justify:            center
  Background:         var(--bg-primary)
  Border:             2px dashed var(--bg-hover)
  Cursor:             pointer
  
  Hover:
    Border Color:     var(--accent-primary)
    Background:       var(--bg-hover)
```

#### Category Selection
```
Label:              "Category"

Select:
  Width:              100%
  Height:             48px (h-12)
  Padding:            0 16px (px-4)
  Background:         var(--bg-primary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Font Size:          15px (text-base)
  Color:              var(--text-primary)
  Cursor:             pointer
  Appearance:         none
  Background Image:   Chevron down icon
  Background Position: right 12px center
  Background Repeat:  no-repeat
  
  Focus:
    Border Color:     var(--accent-primary)
    Outline:          none

Categories:
  - Select a category
  - Educational
  - Entertainment
  - Gaming
  - Music
  - Sports
  - Technology
  - Vlog
  - Other
```

#### Tags Input
```
Label:              "Tags"

Input Container:
  Display:            flex
  Flex Wrap:          wrap
  Gap:                8px (gap-2)
  Padding:            12px (p-3)
  Background:         var(--bg-primary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Min Height:         48px
  Cursor:             text
  
  Focus Within:
    Border Color:     var(--accent-primary)
    
Tag Chip:
  Display:            inline-flex
  Align Items:        center
  Gap:                6px (gap-1.5)
  Height:             28px (h-7)
  Padding:            0 10px (px-2.5)
  Background:         rgba(var(--accent-primary-rgb), 0.1)
  Color:              var(--accent-primary)
  Border Radius:      6px (rounded-md)
  Font Size:          13px (text-sm)
  Font Weight:        500 (font-medium)
  
  Remove Button:
    Size:             16px (w-4 h-4)
    Cursor:           pointer
    Opacity:          0.7
    Hover Opacity:    1
    
Input:
  Flex:               1
  Min Width:          120px
  Height:             28px
  Border:             none
  Background:         transparent
  Color:              var(--text-primary)
  Font Size:          15px (text-base)
  Outline:            none
  
  Placeholder:        "Add tags..."

Helper Text:
  Font Size:          12px (text-xs)
  Color:              var(--text-muted)
  Margin Top:         6px (mt-1.5)
  Text:               "Press Enter to add tags. Max 10 tags."
```

#### Privacy Settings
```
Label:              "Privacy"

Radio Group:
  Display:            flex
  Flex Direction:     column
  Gap:                12px (gap-3)
  Margin Top:         12px (mt-3)
  
Radio Option:
  Display:            flex
  Align Items:        start
  Gap:                12px (gap-3)
  Padding:            16px (p-4)
  Background:         var(--bg-primary)
  Border:             2px solid transparent
  Border Radius:      8px (rounded-lg)
  Cursor:             pointer
  Transition:         var(--transition-fast)
  
  Hover:
    Background:       var(--bg-hover)
    
  Selected:
    Border Color:     var(--accent-primary)
    Background:       rgba(var(--accent-primary-rgb), 0.05)
    
  Radio Button:
    Width:            20px (w-5)
    Height:           20px (h-5)
    Border:           2px solid var(--bg-hover)
    Border Radius:    9999px (rounded-full)
    Flex Shrink:      0
    Margin Top:       2px
    Position:         relative
    
    Checked:
      Border Color:   var(--accent-primary)
      
      Inner Dot:
        Position:     absolute
        Top:          50%
        Left:         50%
        Transform:    translate(-50%, -50%)
        Width:        10px (w-2.5)
        Height:       10px (h-2.5)
        Background:   var(--accent-primary)
        Border Radius: 9999px (rounded-full)
        
  Content:
    Flex:             1
    
    Title:
      Font Size:      15px (text-base)
      Font Weight:    600 (font-semibold)
      Color:          var(--text-primary)
      Margin Bottom:  4px (mb-1)
      
    Description:
      Font Size:      13px (text-sm)
      Color:          var(--text-secondary)
      Line Height:    1.5

Privacy Options:
  1. Public
     - Everyone can watch your video
     
  2. Unlisted
     - Anyone with the link can watch
     
  3. Private
     - Only you can watch your video
```

---

## FORM ACTIONS

### Action Buttons Container
```
Display:              flex
Justify:              space-between
Align Items:          center
Gap:                  16px (gap-4)
Margin Top:           32px (mt-8)
Padding Top:          24px (pt-6)
Border Top:           1px solid var(--bg-hover)

Mobile:
  Flex Direction:     column-reverse
  Align Items:        stretch
```

### Save Draft Button
```
Height:               48px (h-12)
Padding:              0 24px (px-6)
Background:           var(--bg-secondary)
Hover Background:     var(--bg-hover)
Border:               1px solid var(--bg-hover)
Color:                var(--text-primary)
Font Size:            15px (text-base)
Font Weight:          600 (font-semibold)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
```

### Publish Button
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
Display:              flex
Align Items:          center
Gap:                  8px (gap-2)

Disabled:
  Opacity:            0.5
  Cursor:             not-allowed
  
Loading:
  Icon:               Spinner animation
  Text:               "Publishing..."
```

---

## STATE 5: SUCCESS

### Success Card
```
Width:                100%
Padding:              64px 32px (py-16 px-8)
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        16px (rounded-2xl)
Text Align:           center

Success Icon:
  Size:               64px (w-16 h-16)
  Color:              var(--success)
  Margin:             0 auto 24px
  
Title:
  Font Size:          24px (text-2xl)
  Font Weight:        700 (font-bold)
  Color:              var(--text-primary)
  Margin Bottom:      12px (mb-3)
  Text:               "Video Published!"
  
Description:
  Font Size:          15px (text-base)
  Color:              var(--text-secondary)
  Margin Bottom:      32px (mb-8)
  Max Width:          500px
  Margin Left:        auto
  Margin Right:       auto
  Text:               "Your video is now live and ready to be watched."

Actions:
  Display:            flex
  Gap:                12px (gap-3)
  Justify:            center
  Flex Wrap:          wrap
  
  View Video Button:
    Height:           48px (h-12)
    Padding:          0 32px (px-8)
    Background:       var(--accent-primary)
    Hover Background: var(--accent-hover)
    Color:            #000000
    Font Weight:      600 (font-semibold)
    Border Radius:    8px (rounded-lg)
    
  Upload Another:
    Height:           48px (h-12)
    Padding:          0 24px (px-6)
    Background:       var(--bg-secondary)
    Hover Background: var(--bg-hover)
    Border:           1px solid var(--bg-hover)
    Color:            var(--text-primary)
    Font Weight:      600 (font-semibold)
    Border Radius:    8px (rounded-lg)
```

---

## ERROR STATES

### Error Alert
```
Display:              flex
Align Items:          start
Gap:                  12px (gap-3)
Padding:              16px (p-4)
Background:           rgba(var(--error-rgb), 0.1)
Border:               1px solid var(--error)
Border Radius:        8px (rounded-lg)
Margin Bottom:        24px (mb-6)

Icon:
  Size:               20px (w-5 h-5)
  Color:              var(--error)
  Flex Shrink:        0
  
Content:
  Flex:               1
  
  Title:
    Font Size:        15px (text-base)
    Font Weight:      600 (font-semibold)
    Color:            var(--error)
    Margin Bottom:    4px (mb-1)
    
  Message:
    Font Size:        14px (text-sm)
    Color:            var(--error)
    Line Height:      1.5

Retry Button:
  Margin Top:         12px (mt-3)
  Height:             36px (h-9)
  Padding:            0 16px (px-4)
  Background:         var(--error)
  Hover Background:   Darker red
  Color:              white
  Font Size:          13px (text-sm)
  Font Weight:        600 (font-semibold)
  Border Radius:      6px (rounded-md)
  Cursor:             pointer
```

### Common Error Messages
- File too large (max 10GB)
- Invalid file type (MP4, MOV, AVI, MKV, WebM only)
- Video duration too long (max 60 minutes)
- Upload failed - connection lost
- Processing failed - try again
- Publish failed - check required fields

---

## VALIDATION RULES

### Required Fields
- Title (3-100 characters)
- Description (10-5000 characters)
- Category
- Thumbnail (auto-generated or custom)
- Privacy setting

### Optional Fields
- Tags (0-10 tags, 2-30 characters each)

### File Requirements
- Types: MP4, MOV, AVI, MKV, WebM
- Max size: 10GB
- Max duration: 60 minutes
- Min resolution: 360p
- Max resolution: 4K

---

## RESPONSIVE BEHAVIOR

### Desktop (≥1024px)
- Full form layout
- 4-column thumbnail grid
- Side-by-side buttons

### Tablet (768px - 1023px)
- Compact form
- 3-column thumbnail grid
- Side-by-side buttons

### Mobile (<768px)
- Single column form
- 2-column thumbnail grid
- Stacked buttons
- Smaller upload zone (300px min height)

---

## ACCESSIBILITY

### Keyboard Navigation
- Tab through all form fields
- Enter to submit
- Space to toggle privacy options
- Arrow keys in select dropdowns

### ARIA Labels
```
Upload Zone:          aria-label="Upload video files"
Progress Bar:         role="progressbar" aria-valuenow="45"
Form:                 aria-describedby="upload-form"
Required Fields:      aria-required="true"
Error Messages:       role="alert" aria-live="polite"
```

---

**End of Upload Page Design Specification**
