# 🎬 CREATOR SYSTEM - COMPLETE PLAN

## 🚨 PROBLEMA ACTUALĂ:
- ❌ NU există proces de înregistrare creator
- ❌ NU există verificare NSFW/Age
- ❌ NU există reguli/obligațiuni
- ❌ NU există plan de dezvoltare
- ❌ Button "Users" confuz în header
- ⚠️ Avem DOAR profile creator, NIMIC altceva!

---

## 🎯 CREATOR ONBOARDING - PLAN COMPLET

### 1. BUTTON HEADER: "Become a Creator" 
**Locație:** Header (replace "Users")

**Click → Redirect:**
- **IF logged in:** → `/creator/apply`
- **IF not logged in:** → Login modal → `/creator/apply`

---

### 2. CREATOR APPLICATION PAGE (`/creator/apply`)

#### **STEP 1: Eligibility Check**
```
✅ REQUIREMENTS:
- Must be 18+ years old
- Valid email verified
- Account active for 24+ hours
- No strikes/violations

❌ AUTOMATIC REJECTION IF:
- Account < 24 hours old
- Email not verified
- Previous violations
```

#### **STEP 2: Legal Agreement**
```
MUST AGREE TO:
✅ Content Guidelines
✅ DMCA Compliance
✅ Age Verification (2257 compliance)
✅ Revenue Sharing Terms
✅ Content Ownership Declaration
✅ Model Release Forms (if performers appear)
```

#### **STEP 3: Identity Verification**
```
REQUIRED DOCUMENTS:
1. Government-issued ID (passport/driver's license)
   - Must match account name
   - Must show DOB (18+)
   
2. Selfie with ID
   - Face clearly visible
   - ID readable
   - Today's date on paper
   
3. Address Proof (optional for payments)
   - Utility bill
   - Bank statement

VERIFICATION PROCESS:
- Manual review by admin (1-3 business days)
- OR Automated (Stripe Identity, Jumio, Onfido)
```

#### **STEP 4: Content Declaration**
```
DECLARE CONTENT TYPE:
□ Solo performer (yourself only)
□ Couple/Multiple performers
□ Professional studio

IF performers appear:
→ MUST provide Model Release Forms
→ MUST verify all performers 18+
→ 2257 record-keeping compliance
```

#### **STEP 5: Payment Setup**
```
REQUIRED FOR MONETIZATION:
- Stripe Connect account
- OR PayPal business account
- Tax information (W-9 for US, W-8BEN for international)
- Bank account for payouts
```

---

### 3. CREATOR DASHBOARD FEATURES

#### **AFTER APPROVAL:**
```
✅ Upload videos
✅ Manage content
✅ View analytics
✅ Earnings dashboard
✅ Withdrawal requests
✅ Creator badge on profile
```

---

### 4. CONTENT RULES & OBLIGATIONS

#### **MUST DO:**
✅ **2257 Compliance:** Keep records of all performers (ID copies, dates)
✅ **Age Verification:** Verify ALL performers are 18+
✅ **Model Releases:** Signed forms from all performers
✅ **Original Content:** Own copyright or have rights
✅ **Accurate Tagging:** Correct categories/tags
✅ **Legal Content:** No illegal acts (revenge porn, hidden cam, etc.)

#### **FORBIDDEN:**
❌ Underage content (instant ban + legal action)
❌ Non-consensual content
❌ Bestiality, incest, rape simulation
❌ Copyrighted content (stolen from other sites)
❌ Misleading titles/thumbnails
❌ Doxxing/harassment
❌ Extreme violence

#### **CONSEQUENCES:**
- **1st Strike:** Warning + content removal
- **2nd Strike:** 30-day suspension
- **3rd Strike:** Permanent ban + earnings forfeited
- **Illegal content:** Immediate ban + reported to authorities

---

### 5. REVENUE MODEL

#### **MONETIZATION OPTIONS:**

**A. Ad Revenue (Default)**
```
- 60% to creator, 40% to platform
- Minimum $50 for withdrawal
- Monthly payouts (30-day delay)
```

**B. Tips/Donations**
```
- 80% to creator, 20% to platform
- Instant withdrawal available (for verified creators)
- No minimum
```

**C. Premium Content (Future)**
```
- 70% to creator, 30% to platform
- Paywall videos
- Subscription tiers
```

**D. Affiliate Links**
```
- 100% to creator
- Link to products/services
- Platform takes no cut
```

---

### 6. CREATOR TIERS

#### **TIER 1: NEW CREATOR (0-10 videos)**
- Basic analytics
- Standard ad revenue (60%)
- Manual review for each upload

#### **TIER 2: VERIFIED CREATOR (10-50 videos)**
- Detailed analytics
- Increased revenue (65%)
- Auto-approval for uploads
- Priority support

#### **TIER 3: STAR CREATOR (50+ videos, 10K+ views)**
- Advanced analytics
- Premium revenue (70%)
- Featured content slots
- Early access to features
- Dedicated account manager

#### **TIER 4: SUPERSTAR (100K+ views, verified studio)**
- Custom revenue deal
- Direct payouts
- White-label options
- Co-marketing opportunities

---

### 7. CREATOR SUPPORT & GROWTH

**RESOURCES:**
- Creator Academy (tutorials, best practices)
- Community forum
- Email support (priority for paid tiers)
- Monthly creator newsletter
- Content strategy guides

**GROWTH TOOLS:**
- SEO optimization tips
- Thumbnail generator
- Analytics insights
- Promotion opportunities

---

### 8. IMPLEMENTATION PRIORITY

#### **MVP (Week 1-2):**
1. ✅ "Become a Creator" button în header
2. ✅ `/creator/apply` page cu form
3. ✅ Manual verification workflow pentru admin
4. ✅ Creator role assignment
5. ✅ Content upload with metadata

#### **V1.1 (Week 3-4):**
6. ✅ Identity verification (manual review)
7. ✅ Model release upload
8. ✅ 2257 compliance forms
9. ✅ Payment setup (Stripe Connect)
10. ✅ Revenue tracking

#### **V1.2 (Month 2):**
11. ✅ Automated verification (Stripe Identity)
12. ✅ Creator tiers
13. ✅ Payout system
14. ✅ Analytics dashboard
15. ✅ Creator Academy

---

## 🚀 NEXT STEPS - URGENT:

### **ACUM (Today):**
1. Replace "Users" button cu "Become a Creator"
2. Create `/creator/apply` page skeleton
3. Create basic creator application form

### **Mâine:**
4. Implement manual verification workflow
5. Add admin panel for creator approvals
6. Create creator guidelines document

### **Săptămâna asta:**
7. Identity verification flow
8. Model release upload
9. Payment setup integration
10. Revenue tracking foundation

---

## 📋 CREATOR APPLICATION FORM - MOCKUP

```
Step 1: Eligibility
☑ I am 18 years or older
☑ I own the rights to content I will upload
☑ I agree to platform terms

Step 2: Identity
- Full Legal Name: ___________
- Date of Birth: ___________
- Country: ___________
- Upload ID: [Browse File]
- Upload Selfie with ID: [Browse File]

Step 3: Content Type
○ Solo performer (myself only)
○ Couple/Multiple performers
○ Professional studio

Step 4: Legal
☑ I have read and agree to Creator Terms
☑ I understand 2257 compliance requirements
☑ I will provide model releases for all performers

Step 5: Payment (Optional - can complete later)
- Payment Method: [Stripe / PayPal]
- Tax Information: ___________
```

---

**IMPORTANT:** Asta e un sistem COMPLEX care necesită:
- Legal compliance (2257, DMCA)
- Manual review (cel puțin initial)
- Payment processing (Stripe Connect)
- Identity verification

**ETA: 2-3 săptămâni implementare completă**
