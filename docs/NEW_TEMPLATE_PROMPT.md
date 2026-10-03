MASTER PROMPT — ADD A NEW MYLETTER INVITATION TEMPLATE

We are adding a NEW production invitation template to the existing
MyLetter template engine.

IMPORTANT:
Do NOT build a separate editor for this template.
Do NOT duplicate TemplateRenderer.
Do NOT create a new invitation engine.
Do NOT put template source code in Firestore.

The existing MyLetter editor, preview, draft, payment and publishing
architecture must be reused.

==================================================
NEW TEMPLATE
==================================================

Template ID:
[ENTER TEMPLATE ID]

Example:
christian-ivory

Template Name:
[ENTER TEMPLATE NAME]

Example:
Christian Ivory

Category:
[ENTER CATEGORY]

Example:
Wedding

Style:
[ENTER STYLE]

Example:
Christian / Elegant / Editorial

Description:
[ENTER SHORT DESCRIPTION]

Price:
[ENTER PRICE]

Design direction:
[DESCRIBE THE VISUAL DESIGN HERE]

Example:

Elegant Christian wedding invitation.
Warm ivory background.
Champagne/gold accents.
Editorial serif typography.
Subtle church/floral visual language.
Premium, minimal and romantic.
Mobile-first animated web invitation.

==================================================
CORE ARCHITECTURE — DO NOT CHANGE
==================================================

MyLetter has ONE shared editing engine.

Architecture:

MyLetter Editor
      ↓
editorConfig.js
      ↓
local invitation state
      ↓
TemplateRenderer
      ↓
selected template component


Firestore stores:

{
  templateId,
  ownerId,
  status,
  content,
  theme,
  timestamps
}

Firestore DOES NOT store:

- React components
- JSX
- CSS
- animation source
- editor source code
- template source code

Template source stays in the application codebase.

==================================================
CREATE TEMPLATE FOLDER
==================================================

Create:

src/invitation-templates/[template-id]/

For example:

src/invitation-templates/christian-ivory/
  ChristianIvory.jsx
  ChristianIvory.module.css
  defaultData.js
  editorConfig.js

Reuse existing shared template utilities/components where genuinely
appropriate.

Do NOT force this template to share visual styling with another
template.

==================================================
1. TEMPLATE COMPONENT
==================================================

Create the actual invitation design in:

[TemplateName].jsx

This component receives invitation data through the existing
TemplateRenderer architecture.

Conceptually:

function Template({ invitation, ...existingRendererProps }) {
  const { content, theme } = invitation;

  ...
}

Inspect the existing TemplateRenderer API first.

Do NOT invent another renderer API unnecessarily.

The template must be DATA-DRIVEN.

Never hardcode customer-specific information directly into JSX.

BAD:

<h1>Arjun & Anjali</h1>

GOOD:

<h1>
  {content.couple.groomName}
  ...
  {content.couple.brideName}
</h1>

==================================================
2. TEMPLATE CSS
==================================================

Create:

[TemplateName].module.css

The invitation design must remain visually independent from the
MyLetter platform UI.

Platform colors such as Vinho/Rose/Blush must NOT automatically
control invitation styling.

This template can have its own:

- colors
- typography
- spacing
- decorative elements
- responsive behavior
- animations
- visual identity

Keep template-specific CSS inside the template module where practical.

Do not place template-specific variables into global :root.

==================================================
3. MOBILE FIRST
==================================================

The published invitation will primarily be opened from WhatsApp/mobile.

Design mobile-first.

Test at minimum:

360px
390px
430px
768px
1024px
1440px

Requirements:

- no horizontal overflow
- readable typography
- responsive images
- responsive decorative elements
- safe spacing
- long names must not break layout
- long venue names must not break layout
- long addresses must wrap correctly
- animations must remain performant

Desktop should progressively enhance the experience.

==================================================
4. DEFAULT DATA
==================================================

Create:

defaultData.js

This is the official starting/demo content for this template.

Example concept:

export const defaultData = {
  couple: {
    groomName: "...",
    brideName: "..."
  },

  invitation: {
    message: "..."
  },

  wedding: {
    date: "...",
    time: "..."
  },

  venue: {
    name: "...",
    address: "..."
  },

  family: {
    ...
  },

  closing: {
    message: "..."
  }
};

IMPORTANT:

Design the schema based on THIS template's actual content.

Do NOT blindly copy Kerala Heritage's schema if this template requires
different information.

Examples:

Wedding may require:
- couple
- parents
- ceremony
- reception
- venue
- gallery

Birthday may require:
- celebrant name
- age
- date
- venue
- dress code

Baptism may require:
- child name
- parents
- godparents
- church
- reception

The generic editor must adapt to the template.

==================================================
5. EDITOR CONFIG
==================================================

Create:

editorConfig.js

This file tells the generic MyLetter editor what customers may edit.

DO NOT create:

ChristianIvoryEditor.jsx

or another template-specific editor.

Use the existing generic editor.

Example concept:

{
  id: "couple",
  label: "Couple",
  previewTarget: "couple",

  fields: [
    {
      path: "couple.groomName",
      label: "Groom name",
      type: "text",
      previewTarget: "groom-name"
    },

    {
      path: "couple.brideName",
      label: "Bride name",
      type: "text",
      previewTarget: "bride-name"
    }
  ]
}

Inspect the CURRENT editorConfig API before implementing.

Follow the existing engine rather than inventing an incompatible
configuration format.

==================================================
6. SUPPORTED EDITOR FIELD TYPES
==================================================

Reuse existing generic field types wherever possible.

Examples:

text
textarea
date
time
range
select
toggle

Later/current engine may also support:

image
gallery
location
theme preset

Do not create template-specific form controls when a generic field
type already exists.

If this template genuinely requires a reusable new field type, add it
to the generic editing engine cleanly.

==================================================
7. CONTENT VS THEME
==================================================

Maintain the separation:

content
= what the invitation says

theme
= approved visual customization

Example:

content: {
  couple: {
    groomName: "Joshua",
    brideName: "Maria"
  }
}

theme: {
  typography: {
    coupleNames: {
      size: 58
    }
  }
}

Do NOT mix arbitrary CSS into content.

Do NOT expose unrestricted styling to customers.

==================================================
8. TYPOGRAPHY CUSTOMIZATION
==================================================

Real customer content varies significantly in length.

Examples:

Raj

vs

Christopher Alexander Varghese


St. Mary's Church

vs

Syro-Malabar Major Archiepiscopal Cathedral

Therefore identify text that realistically needs controlled sizing.

Possible semantic typography roles:

- couple names
- celebrant name
- invitation message
- event title
- date/time
- venue name
- venue address
- parents/family names
- closing message

ONLY expose controls that make sense for this template.

==================================================
9. IMPORTANT: TYPOGRAPHY MUST BE SCOPED
==================================================

Never use one global customer font-size control for the whole
invitation.

Each typography setting must affect ONLY its intended semantic target.

Example:

theme.typography.coupleNames.size
→ couple names ONLY

theme.typography.venueName.size
→ venue name ONLY

theme.typography.venueAddress.size
→ venue address ONLY

Changing Couple Names size must NOT change:

- invitation message
- event title
- date
- venue
- address
- family
- closing text

Avoid applying customizable font-size variables to parent/root
elements where they will cascade unintentionally.

==================================================
10. SAFE TYPOGRAPHY RANGES
==================================================

Use controlled template-specific ranges.

Example concept:

Couple Names:
36–76

Venue Name:
18–34

Venue Address:
13–22

Invitation Message:
15–26

These are examples only.

Choose ranges appropriate for THIS design.

The default value must reproduce the intended template design.

Do not allow arbitrary CSS/font sizes.

==================================================
11. AUTOMATIC LONG-TEXT PROTECTION
==================================================

Manual font-size adjustment is NOT enough.

The template itself must safely handle long text.

Use techniques such as:

- clamp()
- max-width
- responsive line-height
- wrapping
- overflow protection
- appropriate word breaking where necessary

A customer's chosen size is a preferred/max design size.

The invitation must still adapt safely to a 360px phone.

Never allow typography controls to destroy the layout.

==================================================
12. EDITOR → PREVIEW MAPPING
==================================================

The existing editor supports synchronization between the field being
edited and the corresponding part of the invitation.

Participate in that system.

Use semantic preview targets.

Example:

<section data-preview-target="couple">

<h1 data-preview-target="groom-name">

<section data-preview-target="ceremony">

<h2 data-preview-target="venue-name">

Follow the CURRENT implementation/API.

Do not invent another preview synchronization system.

==================================================
13. PREVIEW TARGETS
==================================================

Define stable semantic preview targets for important sections/elements.

Examples:

cover
couple
groom-name
bride-name
invitation-message
ceremony
event-title
date-time
venue
venue-name
venue-address
family
gallery
closing

Only use targets relevant to this template.

Do NOT use fragile generated CSS module class names as identifiers.

Do NOT locate preview elements based on their text content.

==================================================
14. EDITING PREVIEW
==================================================

The existing editor should be able to do:

Customer focuses Venue Name
        ↓
editorConfig previewTarget
        ↓
preview scrolls to Venue
        ↓
Venue Name becomes active/highlighted

Typing should update the invitation immediately.

Do NOT auto-scroll on every keystroke.

Field focus / section selection should reveal the target.

After that, typing should leave the preview position stable.

==================================================
15. FULL PREVIEW
==================================================

The template must work through the SAME TemplateRenderer in:

- Live Demo
- Editing Preview
- Full Preview
- future published invitation

Full Preview must display the real invitation without:

- editor highlights
- active field markers
- editing overlays
- automatic editor scrolling

Do NOT create a separate FullPreviewTemplate component.

==================================================
16. TEMPLATE SECTIONS
==================================================

Build sections appropriate to THIS design.

For example, a wedding might contain:

Cover
Invitation
Couple
Families
Ceremony
Reception
Venue
Gallery
Closing

But do NOT force every template to use these sections.

A birthday invitation could be:

Cover
Celebrant
Party Details
Venue
Gallery
Message

A baptism could be:

Cover
Child
Parents
Godparents
Ceremony
Reception
Closing

The template determines its experience.

==================================================
17. ANIMATIONS
==================================================

This is an animated web invitation, not a static card.

Use tasteful animation appropriate to the design.

Prefer:

CSS
Motion for React

Use heavier animation tooling only when genuinely necessary.

Possible effects:

- cover reveal
- typography reveal
- botanical movement
- subtle parallax
- section reveals
- image reveals
- decorative movement

Animations must feel premium and restrained.

Do not animate everything.

Respect:

prefers-reduced-motion

Keep mobile performance strong.

==================================================
18. IMAGES / MEDIA
==================================================

If the current MyLetter engine already supports media uploads, use the
existing media architecture.

Do NOT create another storage implementation for this template.

Template code should consume media references supplied through
invitation data.

Example:

content.couple.photo

or:

content.gallery

depending on the existing schema/engine.

Use optimized responsive rendering.

Do not embed customer images directly into template source.

==================================================
19. TEMPLATE REGISTRY
==================================================

Register the new template in the existing:

registry.js

Example concept:

export const templateRegistry = {
  "kerala-heritage": KeralaHeritage,
  "christian-ivory": ChristianIvory
};

Follow the current registry structure exactly.

Do not create a second registry.

==================================================
20. TEMPLATE CATALOG
==================================================

Add the template metadata to the existing catalog.

Include fields currently supported by the marketplace, such as:

id
slug if applicable
name
category
style
description
price
thumbnail/preview
features

Use the existing catalog schema.

Do not duplicate marketplace metadata elsewhere unnecessarily.

==================================================
21. LIVE DEMO
==================================================

The new template must automatically work through the existing:

/demo/[templateId]

or current equivalent route.

Live Demo uses the template's official defaultData.

Do NOT create a separate hardcoded demo page.

The Live Demo must:

- have no platform navbar/footer
- use TemplateRenderer
- show the actual template
- use actual defaultData
- behave like the future invitation

==================================================
22. EDIT THIS TEMPLATE
==================================================

The existing Edit flow must work:

Template details
      ↓
Edit this template
      ↓
Auth if necessary
      ↓
clone defaultData into customer's Firestore draft
      ↓
/customize/[templateId]
      ↓
generic editor loads editorConfig
      ↓
TemplateRenderer displays this template

Do NOT build special routing logic just for this template unless
genuinely required.

==================================================
23. FIRESTORE
==================================================

Do not store template source code in Firestore.

Customer document should reference the template:

{
  templateId: "[template-id]",

  content: {
    ...
  },

  theme: {
    ...
  }
}

Thousands of customer invitations should be able to use the SAME
template implementation while having different content/theme data.

==================================================
24. EXISTING CUSTOMER DATA SAFETY
==================================================

Adding this template must NOT modify or reset existing customer
invitations.

Do not run migrations against unrelated templates unless explicitly
required.

Do not change Kerala Heritage customer data just to support this new
template.

Generic engine improvements must remain backward-compatible where
possible.

==================================================
25. NO FREE-FORM DESIGNER
==================================================

MyLetter is NOT Canva.

Do NOT add:

- arbitrary drag/drop
- absolute positioning controls
- arbitrary CSS
- unrestricted font-family selection
- arbitrary element resizing
- arbitrary section deletion
- unrestricted color picker unless specifically approved

Customers customize curated properties while the professional template
design remains protected.

==================================================
26. DESIGN QUALITY
==================================================

Do not make the invitation look like the MyLetter SaaS/platform UI.

Avoid:

- generic cards everywhere
- dashboard appearance
- excessive pills
- platform buttons inside invitation content
- excessive shadows
- generic SaaS gradients

The invitation should feel like an independently art-directed digital
experience.

==================================================
27. TEST REALISTIC CONTENT
==================================================

Do not test only with short placeholder names.

Test SHORT content.

Example:
Raj
Diya

Also test LONG realistic content.

Example:
Christopher Alexander Varghese
Anjali Maria Joseph

Test long:

- couple names
- family names
- venue names
- venue addresses
- invitation messages

Nothing should overflow or destroy the composition.

==================================================
28. TEST EDITOR INTEGRATION
==================================================

Verify:

1. Template appears in marketplace.

2. Template details page works.

3. Live Demo works.

4. Edit this template works.

5. Correct defaultData creates the draft.

6. Generic editor reads this template's editorConfig.

7. Editing every exposed field updates live preview.

8. Typography controls affect ONLY their intended targets.

9. Field focus reveals corresponding preview target.

10. Preview does not jump on every keystroke.

11. Full Preview has no editor highlights.

12. Mobile Edit → Preview → Back to Editor works.

13. Local state remains intact while switching preview modes.

14. Existing Save Draft architecture works.

15. Refresh after saving restores customer data.

16. Existing templates still work.

==================================================
29. RESPONSIVE TESTING
==================================================

Test at:

360
390
430
768
1024
1440

Pay special attention to:

- long names
- venue names
- addresses
- decorative positioning
- image cropping
- typography
- animation performance
- section spacing
- viewport overflow

==================================================
30. PERFORMANCE
==================================================

Keep template loading lightweight.

Avoid unnecessary:

- dependencies
- animation libraries
- giant images
- duplicate renders
- DOM observers
- client JavaScript

Use optimized images/assets.

Do not add a large dependency solely for one visual effect unless
strongly justified.

==================================================
31. ACCESSIBILITY
==================================================

Maintain:

- readable contrast
- semantic markup
- alt text where appropriate
- keyboard-safe interactive elements
- reduced-motion support

Decorative imagery should not create unnecessary accessibility noise.

==================================================
32. DO NOT BREAK THE PLATFORM
==================================================

After adding the template, verify existing functionality:

- homepage
- marketplace
- template detail
- Kerala Heritage
- authentication
- account
- My Invitations
- editor
- Save Draft
- Live Demo
- Full Preview

Do not perform unrelated platform redesigns.

==================================================
33. FINAL ARCHITECTURE EXPECTATION
==================================================

Adding this template should essentially be:

DESIGN
  ↓
[Template].jsx
[Template].module.css

DATA
  ↓
defaultData.js

EDITABILITY
  ↓
editorConfig.js

REGISTER
  ↓
registry.js
catalog.js

Everything else should come from the existing MyLetter engine.

If adding a new template requires duplicating the editor, preview,
draft or rendering architecture, STOP and inspect the architecture
before continuing.

==================================================
34. FINAL REPORT
==================================================

When complete report:

1. files created

2. files modified

3. template ID

4. template sections

5. defaultData schema

6. editorConfig sections and fields

7. typography controls and their safe ranges

8. preview targets

9. animations implemented

10. responsive/long-content protections

11. registry/catalog changes

12. Live Demo test

13. Editor integration test

14. Save Draft integration test

15. Full Preview test

16. existing-template regression test

17. lint result

18. production build result

19. any generic engine change that was required and why

Do not start another template or unrelated phase.