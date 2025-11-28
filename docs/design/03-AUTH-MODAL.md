# Authentication Modal Design
**Version:** 1.0  
**Created:** November 21, 2025  
**Purpose:** Sign In / Sign Up Modal Interface

---

## OVERVIEW

The authentication modal provides a seamless, modern sign-in and sign-up experience. It uses a centered modal approach with smooth transitions between authentication states.

### Core Principles
- **Minimal friction** - Quick access to authentication
- **Clear messaging** - User knows what's happening
- **Secure** - Password visibility toggle, validation
- **Flexible** - Easy toggle between Sign In/Sign Up
- **Social options** - Quick sign-in alternatives

---

## LAYOUT & STRUCTURE

### Modal Container
```
Overlay:
  Position:             fixed
  Top:                  0
  Left:                 0
  Right:                0
  Bottom:               0
  Background:           rgba(0, 0, 0, 0.75)
  Backdrop Filter:      blur(4px)
  Z-Index:              9999
  
Modal Box:
  Position:             fixed centered
  Top:                  50%
  Left:                 50%
  Transform:            translate(-50%, -50%)
  Width:                440px
  Max Width:            calc(100vw - 32px)
  Background:           var(--bg-elevated)
  Border:               1px solid var(--bg-hover)
  Border Radius:        16px (rounded-2xl)
  Box Shadow:           var(--shadow-2xl)
  Padding:              40px (p-10)
  
Animation:
  Entry:                scale(0.95) opacity-0 → scale(1) opacity-1
  Duration:             200ms
  Timing:               ease-out
```

### Close Button
```
Position:             absolute top-4 right-4
Size:                 40px × 40px
Background:           transparent
Hover Background:     var(--bg-hover)
Border Radius:        8px (rounded-lg)
Icon Size:            20px (w-5 h-5)
Color:                var(--text-secondary)
Hover Color:          var(--text-primary)
Transition:           var(--transition-fast)
Cursor:               pointer
```

---

## SIGN IN MODE

### Header Section
```
Logo/Icon:
  Margin Bottom:      24px (mb-6)
  Size:               48px × 48px
  Background:         gradient cyan
  Border Radius:      12px (rounded-xl)
  Display:            flex center
  
Title:
  Font Size:          28px (text-3xl)
  Font Weight:        700 (font-bold)
  Color:              var(--text-primary)
  Margin Bottom:      8px (mb-2)
  Text:               "Welcome Back"
  
Subtitle:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  Margin Bottom:      32px (mb-8)
  Text:               "Sign in to continue to AdultTube"
```

### Form Fields
```
Field Container:
  Margin Bottom:      20px (mb-5)
  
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
  Background:         var(--bg-secondary)
  Border:             1px solid transparent
  Border Radius:      8px (rounded-lg)
  Font Size:          15px (text-base)
  Color:              var(--text-primary)
  Transition:         var(--transition-fast)
  
  Focus:
    Border Color:     var(--accent-primary)
    Outline:          none
    Box Shadow:       var(--shadow-accent)
    
  Error:
    Border Color:     var(--error)
    
Password Field:
  Position:           relative
  
  Toggle Button:
    Position:         absolute right-3 top-1/2 -translate-y-1/2
    Size:             20px (w-5 h-5)
    Color:            var(--text-muted)
    Hover Color:      var(--text-primary)
    Cursor:           pointer
```

### Error Message
```
Display:              block (when error exists)
Font Size:            12px (text-xs)
Color:                var(--error)
Margin Top:           6px (mt-1.5)
Animation:            slide down + fade in
```

### Remember Me & Forgot Password
```
Container:
  Display:            flex
  Justify:            space-between
  Align Items:        center
  Margin Bottom:      24px (mb-6)
  
Remember Me:
  Display:            flex
  Align Items:        center
  Gap:                8px (gap-2)
  
  Checkbox:
    Width:            18px (w-4.5)
    Height:           18px (h-4.5)
    Border Radius:    4px (rounded)
    Border:           2px solid var(--bg-hover)
    Background:       transparent
    Cursor:           pointer
    
    Checked:
      Background:     var(--accent-primary)
      Border Color:   var(--accent-primary)
      
  Label:
    Font Size:        14px (text-sm)
    Color:            var(--text-secondary)
    Cursor:           pointer
    
Forgot Password:
  Font Size:          14px (text-sm)
  Color:              var(--accent-primary)
  Hover Color:        var(--accent-hover)
  Text Decoration:    none
  Hover Decoration:   underline
  Cursor:             pointer
  Transition:         var(--transition-fast)
```

### Submit Button
```
Width:                100%
Height:               48px (h-12)
Background:           var(--accent-primary)
Hover Background:     var(--accent-hover)
Color:                #000000
Font Size:            15px (text-base)
Font Weight:          600 (font-semibold)
Border:               none
Border Radius:        8px (rounded-lg)
Cursor:               pointer
Transition:           var(--transition-fast)
Margin Bottom:        20px (mb-5)

Loading State:
  Opacity:            0.7
  Cursor:             not-allowed
  Content:            Spinner + "Signing in..."
  
Disabled State:
  Opacity:            0.5
  Cursor:             not-allowed
```

### Divider
```
Display:              flex
Align Items:          center
Gap:                  12px (gap-3)
Margin:               24px 0 (my-6)

Line:
  Flex:               1
  Height:             1px
  Background:         var(--bg-hover)
  
Text:
  Font Size:          13px (text-sm)
  Color:              var(--text-muted)
  Content:            "or continue with"
```

### Social Login Buttons
```
Container:
  Display:            grid
  Grid Columns:       2
  Gap:                12px (gap-3)
  Margin Bottom:      24px (mb-6)
  
Button:
  Height:             48px (h-12)
  Background:         var(--bg-secondary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Display:            flex
  Align Items:        center
  Justify:            center
  Gap:                10px (gap-2.5)
  Cursor:             pointer
  Transition:         var(--transition-fast)
  
  Hover:
    Background:       var(--bg-hover)
    Border Color:     var(--accent-primary)
    
  Icon:
    Size:             20px (w-5 h-5)
    
  Label:
    Font Size:        14px (text-sm)
    Font Weight:      500 (font-medium)
    Color:            var(--text-primary)
```

### Toggle to Sign Up
```
Display:              flex
Justify:              center
Gap:                  6px (gap-1.5)

Text:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  Content:            "Don't have an account?"
  
Link:
  Font Size:          14px (text-sm)
  Font Weight:        600 (font-semibold)
  Color:              var(--accent-primary)
  Hover Color:        var(--accent-hover)
  Text Decoration:    none
  Hover Decoration:   underline
  Cursor:             pointer
  Content:            "Sign Up"
```

---

## SIGN UP MODE (MULTI-STEP)

Sign Up uses a 3-step process to reduce cognitive load and improve conversion rates.

### Progress Indicator
```
Position:             Top of modal (below header)
Display:              Flex, justify center
Gap:                  8px (gap-2)
Margin Bottom:        24px (mb-6)

Step Dot:
  Size:               8px (w-2 h-2)
  Border Radius:      full (rounded-full)
  Background:         var(--bg-hover) (inactive)
  Active Background:  var(--accent-primary)
  Transition:         var(--transition-fast)
```

---

### STEP 1: EMAIL

#### Header
```
Title:
  Text:               "Create Account"
  Font Size:          28px (text-3xl)
  Font Weight:        700 (font-bold)
  Margin Bottom:      8px (mb-2)
  
Subtitle:
  Text:               "Let's get started with your email"
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  Margin Bottom:      32px (mb-8)
```

#### Form Fields
```
Email Field:
  Label:              "Email Address"
  Placeholder:        "Enter your email"
  Type:               email
  Required:           true
  Validation:         Valid email format
  Auto Focus:         true
```

#### Buttons
```
Continue Button:
  Width:              100%
  Height:             48px (h-12)
  Text:               "Continue →"
  (same styling as Sign In button)
  
Back to Sign In:
  (same as current Sign Up toggle)
```

---

### STEP 2: PROFILE

#### Header
```
Title:
  Text:               "Create Your Profile"
  (same styling)
  
Subtitle:
  Text:               "Choose a username and password"
  (same styling)
```

#### Form Fields
```
1. Username Field:
   Label:             "Username"
   Placeholder:       "Choose a username"
   Type:              text
   Required:          true
   Min Length:        3 characters
   Max Length:        20 characters
   Pattern:           [a-zA-Z0-9_]+
   Validation:        Alphanumeric + underscore only
   
2. Password Field:
   Label:             "Password"
   Placeholder:       "Create a strong password"
   Type:              password
   Required:          true
   Min Length:        8 characters
   Toggle Visibility: Yes (eye icon)
   
3. Confirm Password Field:
   Label:             "Confirm Password"
   Placeholder:       "Re-enter your password"
   Type:              password
   Required:          true
   Validation:        Must match password field
   Toggle Visibility: Yes (eye icon)
```

#### Password Strength Indicator (Step 2)
```
Container:
  Margin Top:         8px (mt-2)
  Display:            After password field
  
Bar Container:
  Display:            flex
  Gap:                4px (gap-1)
  Margin Bottom:      6px (mb-1.5)
  
Bar:
  Height:             4px
  Flex:               1
  Background:         var(--bg-hover)
  Border Radius:      2px (rounded-sm)
  Transition:         var(--transition-fast)
  
  Active States:
    Weak:             background var(--error)
    Medium:           background var(--warning)
    Strong:           background var(--success)
    
Label:
  Font Size:          12px (text-xs)
  Color:              var(--text-muted)
  Content:            "Weak" / "Medium" / "Strong"
```

#### Buttons (Step 2)
```
Back Button:
  Width:              auto
  Height:             48px (h-12)
  Padding:            0 24px (px-6)
  Text:               "← Back"
  Background:         var(--bg-secondary)
  Border:             1px solid var(--bg-hover)
  (rest same as submit button styling)
  
Continue Button:
  Width:              100%
  Height:             48px (h-12)
  Text:               "Continue →"
  (same styling as Sign In button)
  
Layout:
  Display:            flex
  Gap:                12px (gap-3)
  Back takes auto width, Continue takes flex-1
```

---

### STEP 3: FINISH

#### Header
```
Title:
  Text:               "Almost Done!"
  (same styling)
  
Subtitle:
  Text:               "Review and accept our terms"
  (same styling)
```

#### Account Preview
```
Container:
  Background:         var(--bg-secondary)
  Border:             1px solid var(--bg-hover)
  Border Radius:      8px (rounded-lg)
  Padding:            16px (p-4)
  Margin Bottom:      24px (mb-6)
  
Preview Items:
  Display:            flex
  Flex Direction:     column
  Gap:                8px (gap-2)
  
  Item:
    Display:          flex
    Align Items:      center
    Gap:              8px (gap-2)
    Font Size:        14px (text-sm)
    
    Icon:
      Size:           16px (w-4 h-4)
      Color:          var(--accent-primary)
      
    Label:
      Color:          var(--text-secondary)
      
    Value:
      Color:          var(--text-primary)
      Font Weight:    500 (font-medium)
```

#### Terms & Conditions (Step 3)
```
Container:
  Display:            flex
  Gap:                8px (gap-2)
  Margin Bottom:      24px (mb-6)
  
Checkbox:
  (same as Remember Me checkbox)
  
Text:
  Font Size:          13px (text-sm)
  Color:              var(--text-secondary)
  Line Height:        1.5
  
  Links:
    Color:            var(--accent-primary)
    Hover Color:      var(--accent-hover)
    Text Decoration:  underline
```

#### Buttons (Step 3)
```
Back Button:
  (same as Step 2 Back button)
  
Submit Button:
  Width:              100%
  Height:             48px (h-12)
  Text:               "Create Account"
  (same styling as Sign In button)
  Disabled Until:     Terms checkbox is checked
```

---

### Multi-Step Navigation

#### Step Transitions
```
Forward Animation:
  Exit:
    transform:        translateX(-30px)
    opacity:          0
    Duration:         200ms
    
  Enter:
    transform:        translateX(30px) → translateX(0)
    opacity:          0 → 1
    Duration:         250ms
    Delay:            50ms
    
Backward Animation:
  Exit:
    transform:        translateX(30px)
    opacity:          0
    Duration:         200ms
    
  Enter:
    transform:        translateX(-30px) → translateX(0)
    opacity:          0 → 1
    Duration:         250ms
    Delay:            50ms
```

#### Step State Management
```
- Email stored after Step 1 validation
- Username + Passwords stored after Step 2 validation
- Final submission in Step 3 after terms acceptance
- User can navigate back without losing data
- Validation persists across steps
```

---

## VALIDATION STATES

### Input Validation
```
Valid State:
  Border Color:       var(--success)
  Icon:               Checkmark (right side)
  Icon Color:         var(--success)
  
Invalid State:
  Border Color:       var(--error)
  Icon:               X mark (right side)
  Icon Color:         var(--error)
  Error Message:      Below input
  
Loading State:
  Icon:               Spinner (right side)
  Color:              var(--accent-primary)
```

### Form Level Errors
```
Container:
  Background:         rgba(var(--error-rgb), 0.1)
  Border:             1px solid var(--error)
  Border Radius:      8px (rounded-lg)
  Padding:            12px 16px (p-3 px-4)
  Margin Bottom:      20px (mb-5)
  Display:            flex
  Gap:                12px (gap-3)
  
Icon:
  Size:               20px (w-5 h-5)
  Color:              var(--error)
  Flex Shrink:        0
  
Message:
  Font Size:          14px (text-sm)
  Color:              var(--error)
  Line Height:        1.4
```

---

## SUCCESS STATE

### Success Message
```
Container:
  Background:         rgba(var(--success-rgb), 0.1)
  Border:             1px solid var(--success)
  Border Radius:      8px (rounded-lg)
  Padding:            16px (p-4)
  Text Align:         center
  
Icon:
  Size:               48px (w-12 h-12)
  Color:              var(--success)
  Margin:             0 auto 12px
  
Title:
  Font Size:          18px (text-lg)
  Font Weight:        600 (font-semibold)
  Color:              var(--text-primary)
  Margin Bottom:      6px (mb-1.5)
  Content:            "Welcome!" / "Account Created!"
  
Message:
  Font Size:          14px (text-sm)
  Color:              var(--text-secondary)
  Content:            "Redirecting..."
```

---

## ANIMATIONS & TRANSITIONS

### Modal Entry
```
Initial:
  transform:          scale(0.95)
  opacity:            0
  
Final:
  transform:          scale(1)
  opacity:            1
  
Duration:             200ms
Timing:               ease-out
```

### Modal Exit
```
Initial:
  transform:          scale(1)
  opacity:            1
  
Final:
  transform:          scale(0.95)
  opacity:            0
  
Duration:             150ms
Timing:               ease-in
```

### Tab Switch (Sign In ↔ Sign Up)
```
Exit Animation:
  transform:          translateX(-20px)
  opacity:            0
  Duration:           150ms
  
Entry Animation:
  transform:          translateX(20px) → translateX(0)
  opacity:            0 → 1
  Duration:           200ms
  Delay:              50ms
```

---

## MOBILE OPTIMIZATIONS

### Modal on Mobile (<640px)
```
Width:                100%
Max Width:            calc(100vw - 32px)
Padding:              32px 24px (p-8 px-6)
Border Radius:        16px (rounded-2xl)

Form Fields:
  Height:             52px (h-13)
  Font Size:          16px (prevent zoom on iOS)
  
Buttons:
  Height:             52px (h-13)
  Font Size:          16px
```

---

## ACCESSIBILITY

### Keyboard Navigation
```
- Tab order: Close → Fields → Remember → Forgot → Submit → Social → Toggle
- Enter key submits form
- Escape key closes modal
- Focus visible: 2px outline var(--accent-primary)
```

### ARIA Labels
```
Modal:                aria-modal="true" role="dialog"
Close Button:         aria-label="Close authentication modal"
Password Toggle:      aria-label="Toggle password visibility"
Form:                 aria-describedby="form-errors"
Required Fields:      aria-required="true"
Error Messages:       role="alert" aria-live="polite"
```

### Screen Reader Announcements
```
- Modal opened: "Authentication modal opened"
- Tab switched: "Switched to Sign Up" / "Switched to Sign In"
- Error: "Error: [error message]"
- Success: "Success: [success message]"
```

---

## USAGE NOTES

1. **Trigger**: Clicking "Sign In" button in header
2. **Close**: Click overlay, close button, or press Escape
3. **Lock Body Scroll**: When modal is open, prevent background scrolling
4. **Focus Trap**: Keep focus within modal when open
5. **Auto-focus**: First input field receives focus on open
6. **Remember State**: Remember which tab user was on if they close/reopen
7. **Validation**: Real-time validation on blur and submit
8. **Loading**: Show loading state during API calls
9. **Redirect**: On success, redirect to previous page or home

---

## EXAMPLE FLOWS

### Sign In Flow
1. User clicks "Sign In" button
2. Modal opens with Sign In form
3. User enters email + password
4. User clicks "Sign In" or presses Enter
5. Loading state shown
6. Success: Redirect to previous page
7. Error: Show error message, keep modal open

### Sign Up Flow
1. User clicks "Sign Up" link in Sign In modal
2. Tab switches to Sign Up form (animated)
3. User fills all fields
4. Real-time validation provides feedback
5. User accepts terms
6. User clicks "Create Account"
7. Success: Show success message → auto redirect
8. Error: Show error, keep modal open

---

## VALIDATION RULES

### Email
- Required
- Valid email format
- Max 254 characters

### Username (Sign Up only)
- Required
- 3-20 characters
- Alphanumeric + underscore only
- Unique (check via API)

### Password
- Required
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Confirm Password (Sign Up only)
- Required
- Must match Password field

---

**End of Authentication Modal Design Specification**
