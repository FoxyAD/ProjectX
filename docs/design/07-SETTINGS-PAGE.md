# Settings Page Design
**Version:** 1.0  
**Created:** November 21, 2025  
**Purpose:** User Preferences & Account Management

---

## OVERVIEW

The settings page allows users to manage their account, privacy, playback preferences, and notifications. It provides a clean, organized interface for all configuration options.

### Core Principles
- **Clear organization** - Settings grouped by category
- **Visual feedback** - Immediate updates where possible
- **Safety** - Confirmations for destructive actions
- **Accessibility** - Keyboard navigation and clear labels
- **Consistency** - Familiar patterns from design system

---

## LAYOUT STRUCTURE

### Page Layout
```
┌──────────────────────────────────────────────────┐
│ Header (64px fixed)                              │
├──────────────────────────────────────────────────┤
│ Sidebar │                                        │
│ (260px) │ Page Title                             │
│         │                                        │
│         │ Tab Navigation                         │
│         │                                        │
│         │ Settings Content                       │
│         │                                        │
└─────────┴────────────────────────────────────────┘
```

### Content Container
```
Max Width:            900px
Padding:              32px (p-8)
Margin:               0 auto
```

---

## PAGE HEADER

### Title Container
```
Margin Bottom:        32px (mb-8)
```

### Page Title
```
Font Size:            32px (text-3xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        8px (mb-2)
```

### Subtitle
```
Font Size:            15px (text-base)
Color:                var(--text-secondary)
```

---

## TAB NAVIGATION

### Tab Container
```
Border Bottom:        1px solid var(--bg-hover)
Margin Bottom:        32px (mb-8)
Display:              flex
Gap:                  32px (gap-8)
Overflow X:           auto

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
User Select:          none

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
1. Account
2. Privacy
3. Playback
4. Notifications
```

---

## SETTINGS SECTION

### Section Container
```
Margin Bottom:        40px (mb-10)
```

### Section Title
```
Font Size:            20px (text-xl)
Font Weight:          700 (font-bold)
Color:                var(--text-primary)
Margin Bottom:        20px (mb-5)
```

### Section Description
```
Font Size:            14px (text-sm)
Color:                var(--text-secondary)
Margin Bottom:        20px (mb-5)
Line Height:          1.6
```

---

## FORM ELEMENTS

### Setting Row
```
Display:              flex
Justify:              space-between
Align Items:          start
Gap:                  24px (gap-6)
Padding:              20px 0 (py-5)
Border Bottom:        1px solid var(--bg-hover)

Last Child:
  Border Bottom:      none

Mobile:
  Flex Direction:     column
  Align Items:        stretch
```

### Setting Label Container
```
Flex:                 1
```

### Setting Label
```
Font Size:            15px (text-base)
Font Weight:          600 (font-semibold)
Color:                var(--text-primary)
Margin Bottom:        4px (mb-1)
```

### Setting Description
```
Font Size:            13px (text-sm)
Color:                var(--text-secondary)
Line Height:          1.5
Max Width:            500px
```

### Setting Control
```
Flex Shrink:          0
Width:                auto
Min Width:            200px

Mobile:
  Width:              100%
  Min Width:          auto
```

---

## INPUT FIELDS

### Text Input
```
Width:                100%
Height:               40px (h-10)
Padding:              0 12px (px-3)
Background:           var(--bg-secondary)
Border:               1px solid var(--bg-hover)
Border Radius:        8px (rounded-lg)
Font Size:            14px (text-sm)
Color:                var(--text-primary)
Transition:           var(--transition-fast)

Focus:
  Border Color:       var(--accent-primary)
  Outline:            none
  
Disabled:
  Opacity:            0.5
  Cursor:             not-allowed
```

### Select Dropdown
```
Width:                100%
Height:               40px (h-10)
Padding:              0 12px (px-3)
Background:           var(--bg-secondary)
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
```

---

## TOGGLE SWITCH

### Switch Container
```
Display:              inline-flex
Align Items:          center
Cursor:               pointer
User Select:          none
```

### Switch Track
```
Width:                44px (w-11)
Height:               24px (h-6)
Background:           var(--bg-hover)
Border Radius:        9999px (rounded-full)
Position:             relative
Transition:           var(--transition-fast)
Cursor:               pointer

Active (On):
  Background:         var(--accent-primary)
```

### Switch Thumb
```
Width:                20px (w-5)
Height:               20px (h-5)
Background:           white
Border Radius:        9999px (rounded-full)
Position:             absolute
Top:                  2px
Left:                 2px
Transition:           transform 200ms ease
Box Shadow:           0 1px 3px rgba(0,0,0,0.2)

Active (On):
  Transform:          translateX(20px)
```

---

## ACCOUNT TAB

### Email Section
```
Setting Row

Label:                "Email address"
Description:          "Your email is used for login and notifications"
Control:              Text input (disabled, shows current email)
```

### Password Section
```
Setting Row

Label:                "Password"
Description:          "Change your password to keep your account secure"
Control:              Button "Change Password"

Button:
  Height:             36px (h-9)
  Padding:            0 16px (px-4)
  Background:         var(--bg-secondary)
  Hover Background:   var(--bg-hover)
  Border:             1px solid var(--bg-hover)
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Border Radius:      6px (rounded-md)
  Transition:         var(--transition-fast)
```

### Username Section
```
Setting Row

Label:                "Username"
Description:          "Your unique identifier across the platform"
Control:              Text input
Max Length:           20
Pattern:              [a-zA-Z0-9_]+
```

### Display Name Section
```
Setting Row

Label:                "Display name"
Description:          "This is how your name appears to other users"
Control:              Text input
Max Length:           50
```

---

## PRIVACY TAB

### Profile Visibility
```
Setting Row

Label:                "Profile visibility"
Description:          "Control who can see your profile and videos"
Control:              Select dropdown

Options:
  - Public (Everyone can see your profile)
  - Private (Only you can see your profile)
```

### Watch History
```
Setting Row

Label:                "Save watch history"
Description:          "Keep track of videos you've watched for recommendations"
Control:              Toggle switch
```

### Favorites Visibility
```
Setting Row

Label:                "Show favorites publicly"
Description:          "Allow others to see your favorite videos"
Control:              Toggle switch
```

### Activity Status
```
Setting Row

Label:                "Show activity status"
Description:          "Let others see when you're online"
Control:              Toggle switch
```

---

## PLAYBACK TAB

### Autoplay
```
Setting Row

Label:                "Autoplay"
Description:          "Automatically play the next recommended video"
Control:              Toggle switch
```

### Default Quality
```
Setting Row

Label:                "Default video quality"
Description:          "Choose the default playback quality for videos"
Control:              Select dropdown

Options:
  - Auto (Recommended)
  - 4K (2160p)
  - HD 1080p
  - HD 720p
  - SD 480p
  - SD 360p
```

### Playback Speed
```
Setting Row

Label:                "Default playback speed"
Description:          "Set your preferred playback speed"
Control:              Select dropdown

Options:
  - 0.25x
  - 0.5x
  - 0.75x
  - Normal (1x)
  - 1.25x
  - 1.5x
  - 1.75x
  - 2x
```

### Subtitles
```
Setting Row

Label:                "Always show subtitles"
Description:          "Display subtitles automatically when available"
Control:              Toggle switch
```

### Theater Mode
```
Setting Row

Label:                "Default to theater mode"
Description:          "Start videos in theater mode by default"
Control:              Toggle switch
```

---

## NOTIFICATIONS TAB

### Email Notifications
```
Setting Row

Label:                "Email notifications"
Description:          "Receive updates and alerts via email"
Control:              Toggle switch
```

### New Uploads
```
Setting Row

Label:                "New uploads from subscriptions"
Description:          "Get notified when channels you follow upload new content"
Control:              Toggle switch
```

### Comments
```
Setting Row

Label:                "Comments on your videos"
Description:          "Receive notifications for new comments"
Control:              Toggle switch
```

### Likes
```
Setting Row

Label:                "Likes on your videos"
Description:          "Get notified when someone likes your video"
Control:              Toggle switch
```

### Replies
```
Setting Row

Label:                "Replies to your comments"
Description:          "Be notified when someone replies to you"
Control:              Toggle switch
```

---

## SAVE BUTTON

### Button Container
```
Display:              flex
Justify:              flex-end
Padding Top:          24px (pt-6)
Border Top:           1px solid var(--bg-hover)
Margin Top:           32px (mt-8)
```

### Save Button
```
Height:               40px (h-10)
Padding:              0 24px (px-6)
Background:           var(--accent-primary)
Hover Background:     var(--accent-hover)
Color:                #000000
Font Size:            14px (text-sm)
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
  Opacity:            0.7
  Cursor:             not-allowed
  
  Icon:               Spinner animation
```

---

## DANGER ZONE

### Container
```
Margin Top:           48px (mt-12)
Padding:              24px (p-6)
Background:           rgba(239, 68, 68, 0.05)
Border:               1px solid rgba(239, 68, 68, 0.2)
Border Radius:        12px (rounded-xl)
```

### Title
```
Font Size:            18px (text-lg)
Font Weight:          700 (font-bold)
Color:                var(--error)
Margin Bottom:        16px (mb-4)
Display:              flex
Align Items:          center
Gap:                  8px (gap-2)

Icon:
  Size:               20px (w-5 h-5)
```

### Description
```
Font Size:            14px (text-sm)
Color:                var(--text-secondary)
Margin Bottom:        16px (mb-4)
Line Height:          1.6
```

### Delete Account Button
```
Height:               40px (h-10)
Padding:              0 20px (px-5)
Background:           transparent
Border:               2px solid var(--error)
Color:                var(--error)
Hover Background:     rgba(239, 68, 68, 0.1)
Font Size:            14px (text-sm)
Font Weight:          600 (font-semibold)
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
```

---

## CHANGE PASSWORD MODAL

### Modal Container
```
(same as Auth Modal container from 03-AUTH-MODAL.md)

Width:                500px
Max Width:            calc(100vw - 32px)
```

### Modal Title
```
Font Size:            24px (text-2xl)
Font Weight:          700 (font-bold)
Margin Bottom:        24px (mb-6)
```

### Form Fields
```
Current Password:
  Label:              "Current password"
  Type:               password
  Required:           true
  
New Password:
  Label:              "New password"
  Type:               password
  Required:           true
  Min Length:         8
  
  Strength Indicator:
    (same as signup form password strength)
    
Confirm New Password:
  Label:              "Confirm new password"
  Type:               password
  Required:           true
  
Validation:
  - Passwords must match
  - New password must be different from current
  - Minimum 8 characters
```

### Modal Actions
```
Display:              flex
Justify:              flex-end
Gap:                  12px (gap-3)
Margin Top:           24px (mt-6)

Cancel Button:
  Height:             40px (h-10)
  Padding:            0 20px (px-5)
  Background:         var(--bg-secondary)
  Hover Background:   var(--bg-hover)
  Border:             1px solid var(--bg-hover)
  
Change Password Button:
  Height:             40px (h-10)
  Padding:            0 24px (px-6)
  Background:         var(--accent-primary)
  Hover Background:   var(--accent-hover)
  Color:              #000000
```

---

## DELETE ACCOUNT CONFIRMATION MODAL

### Modal Container
```
(same as above)

Width:                450px
```

### Warning Icon
```
Size:                 64px (w-16 h-16)
Color:                var(--error)
Margin:               0 auto 24px
```

### Modal Title
```
Font Size:            24px (text-2xl)
Font Weight:          700 (font-bold)
Color:                var(--error)
Margin Bottom:        16px (mb-4)
Text Align:           center
```

### Warning Message
```
Font Size:            15px (text-base)
Color:                var(--text-secondary)
Margin Bottom:        24px (mb-6)
Text Align:           center
Line Height:          1.6
```

### Confirmation Text
```
Font Size:            14px (text-sm)
Color:                var(--text-primary)
Margin Bottom:        12px (mb-3)
Text:                 "Type DELETE to confirm:"
```

### Confirmation Input
```
Width:                100%
Height:               40px (h-10)
Padding:              0 12px (px-3)
Background:           var(--bg-secondary)
Border:               2px solid var(--error)
Border Radius:        8px (rounded-lg)
Font Size:            14px (text-sm)
Color:                var(--text-primary)
Text Align:           center
Margin Bottom:        24px (mb-6)

Focus:
  Border Color:       var(--error)
  Outline:            none
```

### Modal Actions
```
Display:              flex
Gap:                  12px (gap-3)

Cancel Button:
  Flex:               1
  Height:             40px (h-10)
  Background:         var(--bg-secondary)
  Hover Background:   var(--bg-hover)
  Border:             1px solid var(--bg-hover)
  
Delete Button:
  Flex:               1
  Height:             40px (h-10)
  Background:         var(--error)
  Hover Background:   Darker red
  Color:              white
  
  Disabled:
    Opacity:          0.5
    Cursor:           not-allowed
```

---

## SUCCESS TOAST

### Toast Container
```
Position:             fixed
Bottom:               24px
Right:                24px
Width:                350px
Padding:              16px 20px (py-4 px-5)
Background:           var(--bg-elevated)
Border:               1px solid var(--success)
Border Radius:        8px (rounded-lg)
Box Shadow:           var(--shadow-xl)
Z-Index:              9999
Display:              flex
Align Items:          center
Gap:                  12px (gap-3)

Animation:
  Entry:              slideInRight + fadeIn 300ms
  Exit:               slideOutRight + fadeOut 200ms
  
Auto Dismiss:         3 seconds
```

### Success Icon
```
Size:                 20px (w-5 h-5)
Color:                var(--success)
Flex Shrink:          0
```

### Toast Message
```
Font Size:            14px (text-sm)
Color:                var(--text-primary)
Flex:                 1
```

### Close Button
```
Size:                 20px (w-5 h-5)
Color:                var(--text-muted)
Hover Color:          var(--text-primary)
Cursor:               pointer
Transition:           var(--transition-fast)
```

---

## LOADING STATES

### Skeleton Settings Row
```
Display:              flex
Justify:              space-between
Padding:              20px 0 (py-5)
Border Bottom:        1px solid var(--bg-hover)

Left:
  Flex:               1
  
  Title Skeleton:
    Width:            200px
    Height:           16px (h-4)
    Background:       var(--bg-secondary)
    Border Radius:    4px (rounded)
    Margin Bottom:    8px (mb-2)
    Animation:        pulse
    
  Description Skeleton:
    Width:            300px
    Height:           12px (h-3)
    Background:       var(--bg-secondary)
    Border Radius:    4px (rounded)
    Animation:        pulse

Right:
  Width:              200px
  Height:             40px (h-10)
  Background:         var(--bg-secondary)
  Border Radius:      8px (rounded-lg)
  Animation:          pulse
```

---

## RESPONSIVE BEHAVIOR

### Desktop (≥768px)
- Two-column settings rows
- Full width inputs
- Side-by-side controls

### Mobile (<768px)
- Single column layout
- Stacked settings rows
- Full width controls
- Smaller padding

---

## ACCESSIBILITY

### Keyboard Navigation
```
Tab:                  Navigate through settings
Enter/Space:          Toggle switches, activate buttons
Escape:               Close modals
```

### ARIA Labels
```
Toggle switch:        aria-label="[Setting name]"
                     aria-checked="true|false"
Settings section:     role="region" aria-labelledby="[section-id]"
Form inputs:          aria-describedby="[description-id]"
Danger zone:          role="alert"
```

### Screen Reader
```
- Announce setting changes
- Clear field labels
- Error messages read aloud
- Success confirmations
```

---

## STATE MANAGEMENT

### Unsaved Changes Detection
```
- Track form state changes
- Warn before leaving page
- Offer to save or discard
```

### Save States
```
- Idle (default)
- Saving (loading spinner)
- Saved (success toast)
- Error (error message)
```

---

**End of Settings Page Design Specification**
