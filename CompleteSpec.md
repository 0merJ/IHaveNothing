# BUILD PROMPT — I HAVE NOTHING

## 1. PROJECT OVERVIEW

Build a polished, modern, full-stack web application called **I Have Nothing**.

I Have Nothing is a personal digital wardrobe and outfit management platform designed for people who own plenty of clothes but struggle to decide what to wear.

The idea is simple: users upload the clothing they own, manually create outfits using those items, organise everything with tags, browse previously configured outfits and track how often they wear them.

The brand name is intentionally humorous and relatable. Someone standing in front of a wardrobe full of clothes saying "I have nothing to wear" is the exact problem this website solves.

### Brand identity

- **Name:** I Have Nothing
- **Primary tagline:** Your wardrobe says otherwise.
- **Alternative messaging:** Stop staring. Start wearing.
- **Purpose:** Turn a user's existing wardrobe into an organised, reusable collection of outfits.
- **Target audience:** Anyone who struggles with choosing outfits, particularly people who care about their clothing, personal style and wardrobe organisation.

This is NOT an ecommerce website, social media platform or AI stylist.

It is a personal wardrobe management system that allows users to organise their clothes, create outfits themselves and easily find outfits they've previously put together.

---

# 2. CORE PRODUCT PRINCIPLES

The application must follow these principles:

1. The user should be able to upload clothing quickly and easily.
2. The user manually decides which clothing items work together.
3. Clothing items must be reusable across multiple outfits.
4. Outfits must exist as independent entities rather than being permanently attached to one clothing item.
5. Users must be able to discover outfits starting from any clothing item.
6. Tags should be optional and flexible.
7. Users should be able to favourite outfits.
8. Users should be able to track when and how often they wear outfits.
9. The website should help users discover underused outfits without forcing recommendations.
10. The interface should be visually appealing, intuitive, minimal and premium.
11. The core functionality must work without AI.
12. Avoid unnecessary features and excessive complexity.

---

# 3. DESIGN DIRECTION

Design the website as a premium, minimal, fashion-oriented digital product.

The website should feel like a modern fashion editorial mixed with a well-designed wardrobe management tool.

### Visual direction

- Minimalist.
- Clean.
- Premium.
- Modern.
- Fashion-oriented.
- Spacious layouts.
- Strong typography.
- Subtle interactions.
- Well-organised image grids.
- Visually consistent clothing imagery.
- Responsive across desktop, tablet and mobile.

Avoid:

- Generic SaaS dashboard aesthetics.
- Excessive gradients.
- Excessive rounded cards everywhere.
- Too many colours.
- Cluttered interfaces.
- Excessive icons.
- Unnecessary charts.
- Overly complicated navigation.
- AI-generated filler content.
- Interfaces that look like a generic admin panel.

### Colour palette

Use a restrained colour palette.

Preferred direction:

- Warm off-white or subtle cream backgrounds.
- Black or charcoal text.
- Neutral grey secondary text.
- Muted borders.
- Subtle accent colour for interactions.
- Optional muted olive, burgundy or similar restrained accent.

The design should look intentional, not overly colourful.

### Typography

Use a modern, high-quality typography system.

Typography should be clear and hierarchy-driven. Consider a combination of a modern sans-serif for the interface and a slightly distinctive display font for headings where appropriate.

### Clothing imagery

Clothing images are central to the application.

The wardrobe should display clothing items as visually clean images. The interface must prioritise clothing imagery over metadata.

When possible, clothing images should be displayed against clean backgrounds, preferably isolated from their original surroundings.

Do not rely on placeholder images as the permanent solution. Users should be able to upload and manage their own images.

---

# 4. APPLICATION STRUCTURE

The application should have the following main sections:

1. Dashboard / Home
2. My Wardrobe
3. My Outfits
4. Outfit Discovery
5. Favourites

These should be accessible through a clean, intuitive navigation system.

On desktop, use a sidebar or similarly elegant navigation layout.

On mobile, use an appropriately adapted navigation system.

---

# 5. USER AUTHENTICATION

Implement proper user authentication.

Users should be able to:

- Create an account.
- Sign in.
- Sign out.
- Maintain a persistent session.
- Access only their own wardrobe and outfits.
- Edit basic account settings.

Each user's clothing items, outfits, tags and wear history must be associated with their account.

Ensure data is protected so one user cannot access another user's wardrobe or data.

---

# 6. DASHBOARD / HOME PAGE

The dashboard is the main hub after login.

It should immediately communicate the purpose of the website and make it easy for users to find or create outfits.

### Dashboard layout

At the top:

**I HAVE NOTHING**

**What are we wearing?**

Supporting text:

"Your wardrobe, ready to go."

Provide easy access to:

- My Wardrobe
- My Outfits
- Find an Outfit
- Favourites

### Dashboard sections

#### A. Recently saved outfits

Display a visually appealing grid or horizontal row of recently created outfits.

Each outfit preview should display:

- Outfit image or visual composition of its clothing items.
- Outfit name.
- Favourite status.
- Optional tags.
- Wear count.

Clicking an outfit should open its full detail page.

#### B. Start with an item

Display recently added or favourite clothing items.

The user should be able to click any item to immediately view all outfits associated with it.

#### C. Quick actions

Include intuitive actions such as:

- Add clothing.
- Create outfit.
- Find an outfit.
- View favourites.

The dashboard should not be overloaded with analytics.

The primary goal is helping the user quickly decide what to wear.

---

# 7. MY WARDROBE

Create a dedicated wardrobe page where users can browse all the clothing they own.

The clothing should be organised into categories.

## Clothing categories

### Tops

Examples:

- T-shirts.
- Shirts.
- Hoodies.
- Sweatshirts.
- Sweaters.
- Knitwear.

### Bottoms

Examples:

- Jeans.
- Cargo trousers.
- Joggers.
- Shorts.
- Chinos.
- Other trousers.

### Outerwear

Examples:

- Jackets.
- Coats.
- Overshirts.
- Blazers.

### Shoes

Examples:

- Trainers.
- Boots.
- Loafers.
- Formal shoes.
- Sandals.

### Accessories

Examples:

- Caps.
- Hats.
- Watches.
- Bags.
- Other accessories.

Categories should be extensible and easy to manage.

---

## Wardrobe interface

The user should be able to:

- Browse all items.
- Switch between categories.
- Search clothing items.
- Filter items by tags.
- Sort items.
- Add items.
- Edit items.
- Delete items.
- View item details.
- See outfits associated with an item.

Display clothing items in a clean visual grid.

Each item should display its image and, optionally, its name or tags.

Do not overcrowd the clothing cards with information.

---

# 8. ADDING CLOTHING ITEMS

Make uploading clothing as frictionless as possible.

The user should be able to upload an image of an item and quickly categorise it.

## Upload workflow

1. Click Add Item.
2. Upload or select an image.
3. Choose a clothing category.
4. Add a name if desired.
5. Optionally select tags.
6. Optionally add additional metadata.
7. Save the item.

The category and image should be the only essential information required, apart from any technical requirements for the upload.

### Optional item metadata

Allow the user to add:

- Name.
- Category.
- Colour.
- Brand.
- Tags.
- Notes.

These fields must not make uploading unnecessarily complicated.

### Image management

Users should be able to:

- Upload images.
- Replace images.
- Delete images.
- Preview images before saving.

If feasible, implement image cropping and background removal as an enhancement. Background removal should not be a prerequisite for the core functionality.

Do not block the user from uploading images because they aren't perfectly photographed.

---

# 9. CLOTHING TAGS

Allow users to assign optional tags to individual clothing items.

Tags should be flexible and user-defined rather than restricted to a fixed list.

Examples:

- Gym.
- Casual.
- Streetwear.
- Smart.
- Summer.
- Winter.
- Holiday.
- Work.
- Everyday.
- Date.

Users should be able to:

- Create tags.
- Assign multiple tags to an item.
- Remove tags.
- Filter clothing by tags.
- Reuse existing tags.

Tags are optional.

Users must not be forced to tag every item.

Tags should help organise the wardrobe rather than introduce unnecessary administrative work.

---

# 10. OUTFIT BUILDER

This is one of the most important features of the application.

Users must be able to manually create outfits by combining items from their wardrobe.

An outfit is an independent entity that references multiple clothing items.

An outfit must not be permanently associated with a single bottom, top or category.

A clothing item can belong to many different outfits.

An outfit can be accessed through any of the clothing items it contains.

## Creating an outfit

Users should be able to:

1. Click Create Outfit.
2. Select clothing items from their wardrobe.
3. Preview the combination.
4. Give the outfit a name.
5. Add optional tags.
6. Add optional notes.
7. Save the outfit.

### Outfit components

An outfit can contain:

- One or more tops.
- One or more bottoms.
- Zero or more outerwear items.
- Zero or more shoes.
- Zero or more accessories.

Outerwear, shoes and accessories must be optional.

The system should not force the user to select every category.

Users should be able to create combinations that reflect their actual style and clothing habits.

For example, an outfit might contain:

- Black cargo trousers.
- White oversized T-shirt.
- Black trainers.
- Optional leather jacket.
- Optional cap.

Another outfit might contain:

- Blue jeans.
- Sweater.
- Boots.

The user should be free to construct their outfits without rigid rules.

## Outfit preview

Create a visually appealing outfit composition that displays the selected items together.

The composition should prioritise the clothing imagery and allow the user to see the entire combination.

Avoid simply displaying a list of text names.

## Editing outfits

Users should be able to:

- Add items.
- Remove items.
- Replace items.
- Rename outfits.
- Change tags.
- Edit notes.
- Delete outfits.

## Multiple outfit combinations

The same clothing item must be able to appear in numerous outfits.

For example, the same pair of trousers may be used in:

- Outfit A.
- Outfit B.
- Outfit C.
- Outfit D.

The system must support this naturally.

---

# 11. MY OUTFITS

Create a dedicated page where users can browse all their saved outfits.

This is separate from the wardrobe page.

The outfits page should allow users to browse their complete collection of outfits.

### Outfit grid

Each outfit card should display:

- Outfit composition or image.
- Outfit name.
- Favourite indicator.
- Tags.
- Wear count.
- Optionally, last worn information.

The design should remain visually clean.

### Sorting options

Allow users to sort outfits by:

- Recently created.
- Recently worn.
- Least recently worn.
- Most worn.
- Least worn.
- Never worn.
- Favourites.

### Filtering options

Allow users to filter outfits by:

- Tags.
- Favourite status.
- Clothing items.
- Clothing categories.
- Wear frequency, if useful.

Users should be able to combine filters where practical.

---

# 12. FIND OUTFITS THROUGH CLOTHING ITEMS

This feature is fundamental to the product.

Users should be able to start with any clothing item they own and discover all previously saved outfits containing that item.

## Workflow

1. Open My Wardrobe.
2. Select a clothing item.
3. Open its detail page.
4. View all outfits containing that item.

For example:

The user clicks a pair of black cargo trousers.

The website displays all saved outfits that include those trousers.

The user can then select an outfit and view the complete combination.

This functionality must work regardless of whether the selected item is a top, bottom, jacket, shoe or accessory.

### Item detail page

The item detail page should include:

- Item image.
- Item name.
- Category.
- Optional tags.
- Optional metadata.
- Edit controls.
- Delete controls.
- Outfits containing this item.

The outfits associated with the item should be prominently displayed.

The user should also be able to create a new outfit starting from this item.

For example:

"Create outfit with this item"

This should open the outfit builder with the selected clothing item already included.

---

# 13. FAVOURITES

Implement a favourites system for outfits.

Users should be able to mark any outfit as a favourite and remove it from favourites at any time.

Use an intuitive heart icon or similar indicator.

Favourite status must be independent of wear count.

An outfit can be:

- Favourite and frequently worn.
- Favourite and rarely worn.
- Not favourite but frequently worn.
- Not favourite and rarely worn.

These are different pieces of information and must be tracked independently.

### Favourite functionality

Users should be able to:

- Favourite an outfit.
- Unfavourite an outfit.
- Filter their outfits to favourites.
- Browse favourites in a dedicated section.
- Favourite or unfavourite directly from outfit cards.
- Favourite or unfavourite from the outfit detail page.

The interaction should be instant and intuitive.

---

# 14. OUTFIT WEAR TRACKING

Implement outfit wear tracking.

Users should be able to record when they wear an outfit.

Every outfit must have a wear history.

## Wear tracking interaction

Provide a prominent but unobtrusive button:

"I wore this"

When clicked:

1. Record a wear event.
2. Increment the outfit's wear count.
3. Record the date and time of the event.
4. Update the last worn date.
5. Refresh the interface.

The action should be quick and frictionless.

Avoid unnecessary confirmation dialogs.

## Outfit statistics

Each outfit should store and display:

- Total wear count.
- Last worn date.
- Wear history.

For example:

**Worn 12 times**

**Last worn 3 days ago**

Users should be able to view their wear history when opening an outfit.

## Wear history data

Do not store only a numeric counter.

Store each individual wear event as a separate record associated with the outfit.

Each event should include:

- Outfit ID.
- User ID.
- Date and time worn.

The wear count should be derived from the wear history or maintained through a reliable mechanism that cannot become inconsistent with the history.

The system should support future functionality such as:

- Wears this month.
- Wears this year.
- Most worn outfits.
- Least worn outfits.
- Last worn dates.
- Outfit rotation insights.

These advanced statistics do not need to be implemented initially, but the data architecture must support them.

---

# 15. OUTFIT ROTATION AND DISCOVERY

The application should help users discover outfits they haven't worn recently.

This should be a helpful feature, not a restrictive system.

Users should be able to sort their outfits by:

- Least recently worn.
- Least worn.
- Never worn.
- Most worn.

The website should make it easy to discover underused outfits.

Examples of subtle indicators:

- Frequently worn.
- Recently worn.
- Never worn.
- Underused.

These labels should be based on actual user data, not arbitrary AI-generated assessments.

Do not force users to wear alternative outfits.

The purpose is to help users remember outfits they may have forgotten about.

---

# 16. RANDOM OUTFIT PICKER

Implement a simple random outfit picker using saved outfits.

Users should be able to click a button such as:

"Pick an outfit"

The system should randomly select an outfit from the user's saved outfits.

The random picker should optionally support filtering, for example:

- All outfits.
- Favourites.
- A specific tag.
- Outfits not worn recently.
- Never worn outfits.

If the user applies a filter, the random picker should select from the matching outfits.

The random picker must not create new outfit combinations.

It should select from existing, saved outfits.

The selected outfit should be displayed clearly with the option to open its detail page.

---

# 17. OUTFIT TAGS

Allow users to add optional tags to outfits.

Tags are separate from clothing item tags.

Examples:

- Gym.
- Casual.
- Streetwear.
- Smart.
- Summer.
- Winter.
- Holiday.
- Work.
- Night out.
- Date.
- Everyday.

Users should be able to:

- Create tags.
- Assign multiple tags to an outfit.
- Remove tags.
- Filter outfits by tags.
- Reuse existing tags.

Outfit tags should be particularly useful for filtering the My Outfits page and random outfit picker.

For example, selecting the Gym tag should show gym outfits, not merely clothing items that happen to have a Gym tag.

Tags should be optional and flexible.

---

# 18. FAVOURITES, OUTFIT DISCOVERY AND NAVIGATION

The website should provide two main ways to find an outfit.

### Path A: Start with a clothing item

Wardrobe → Select item → View outfits containing the item → Choose outfit.

### Path B: Start with an outfit

My Outfits → Browse, filter or sort → Choose outfit.

### Path C: Start with favourites

Favourites → Browse favourite outfits → Choose outfit.

### Path D: Start with a random outfit

Random Outfit Picker → Select outfit → Choose outfit.

All these paths should work naturally.

The application should not make users repeatedly navigate through unnecessary menus.

---

# 19. OUTFIT DETAIL PAGE

Every outfit should have its own detail page or modal, depending on the design.

The outfit detail view should display:

- Outfit name.
- Full clothing composition.
- All constituent items.
- Outfit tags.
- Favourite status.
- Total wear count.
- Last worn date.
- Wear history.
- Notes, if any.

### Actions

Users should be able to:

- Mark the outfit as worn.
- Favourite or unfavourite it.
- Edit it.
- Delete it.
- View any constituent clothing item.
- View the wear history.

The outfit detail page should be visually focused on the outfit.

---

# 20. DATABASE AND DATA ARCHITECTURE

Design a clean relational data model.

Prefer a relational database such as PostgreSQL.

Suggested entities:

## Users

- ID.
- Email.
- Authentication details.
- Created timestamp.

## Clothing items

- ID.
- User ID.
- Name.
- Category.
- Subcategory, if necessary.
- Image URL or storage reference.
- Colour, optional.
- Brand, optional.
- Notes, optional.
- Created timestamp.
- Updated timestamp.

## Tags

Tags should support flexible reuse.

Potential structure:

- ID.
- User ID.
- Name.
- Tag type, where applicable.

Tag type may distinguish:

- Clothing tags.
- Outfit tags.

Alternatively, use a separate tagging structure if that results in a cleaner design.

## Clothing item tags

A many-to-many relationship between clothing items and tags.

## Outfits

- ID.
- User ID.
- Name.
- Notes.
- Favourite status.
- Created timestamp.
- Updated timestamp.

## Outfit items

A many-to-many relationship between outfits and clothing items.

This is essential.

An item can belong to multiple outfits, and an outfit can contain multiple items.

## Outfit tags

A many-to-many relationship between outfits and tags.

## Outfit wear history

- ID.
- User ID.
- Outfit ID.
- Date and time worn.

The database should support efficient queries for:

- Outfits containing a specific item.
- User's favourite outfits.
- Outfits filtered by tags.
- Most worn outfits.
- Least worn outfits.
- Last worn dates.
- Never worn outfits.
- Random outfit selection from filtered results.

Implement appropriate database constraints, indexing and ownership protections.

---

# 21. RECOMMENDED TECH STACK

Use a modern, maintainable stack.

Preferred stack:

- **Frontend:** Next.js.
- **Language:** TypeScript.
- **Framework:** React.
- **Styling:** Tailwind CSS.
- **UI components:** A well-designed component library such as shadcn/ui where appropriate.
- **Backend:** Next.js server-side functionality or an appropriate backend architecture.
- **Database:** PostgreSQL.
- **Authentication:** Supabase Auth or an equivalent reliable authentication solution.
- **Storage:** Supabase Storage or an equivalent object storage service for clothing images.

This is a recommendation, not an excuse to unnecessarily overcomplicate the architecture.

Use a stack that is maintainable, secure, performant and suitable for a real deployment.

If using Supabase:

- Implement proper authentication.
- Implement Row Level Security.
- Restrict access to user-owned records.
- Store clothing images securely.
- Ensure storage policies protect user uploads.

---

# 22. RESPONSIVE DESIGN

The website must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

The mobile interface should not simply be a compressed desktop interface.

Adapt:

- Navigation.
- Clothing grids.
- Outfit composition.
- Upload workflows.
- Filtering.
- Outfit cards.
- Detail pages.

Ensure the application remains intuitive and usable on smaller screens.

---

# 23. UX REQUIREMENTS

The application should have excellent usability.

Implement:

- Loading states.
- Empty states.
- Error handling.
- Upload progress.
- Success feedback.
- Confirmation where destructive actions require it.
- Search.
- Filtering.
- Sorting.
- Responsive layouts.
- Accessible interactions.
- Keyboard navigation where appropriate.

### Empty states

Empty states are particularly important.

For example, if the user has no clothing:

**Your wardrobe is looking a little empty.**

"Start by uploading the clothes you already own."

Button:

**Add your first item**

If the user has no outfits:

**You haven't put anything together yet.**

"Start with one item and build an outfit around it."

Button:

**Create an outfit**

If the user has no favourites:

**Nothing favourite-worthy yet?**

"Heart the outfits you love and they'll show up here."

Empty states should be designed intentionally and should not look like errors.

---

# 24. FEATURES NOT TO IMPLEMENT IN THE INITIAL VERSION

Do not overbuild the product.

The following features are explicitly outside the initial MVP unless the architecture naturally supports them and implementation is straightforward:

- AI-generated outfits.
- AI fashion recommendations.
- Social networking.
- Sharing outfits publicly.
- Followers.
- Comments.
- Messaging.
- Shopping integrations.
- Ecommerce.
- Weather-based recommendations.
- Complex calendar planning.
- Virtual try-on.
- Body measurements.
- Automated fashion scoring.
- Complex wardrobe analytics.
- Gamification.
- Subscription systems.

Do not implement these just because they seem interesting.

Focus on the product described in this prompt.

---

# 25. MVP FUNCTIONAL REQUIREMENTS

The initial release must include:

### Authentication

- Account creation.
- Login.
- Logout.
- Persistent sessions.

### Wardrobe

- Upload clothing.
- Categorise clothing.
- Edit clothing.
- Delete clothing.
- View clothing.
- Search clothing.
- Filter clothing by tags.
- Browse categories.

### Tags

- Create flexible tags.
- Assign tags to clothing.
- Assign tags to outfits.
- Filter using tags.

### Outfits

- Create outfits manually.
- Add multiple clothing items.
- Reuse clothing items across multiple outfits.
- Edit outfits.
- Delete outfits.
- View outfit composition.
- Browse outfits.
- View outfits associated with a specific item.

### Favourites

- Favourite outfits.
- Unfavourite outfits.
- Browse favourites.
- Filter favourites.

### Wear tracking

- Record an outfit wear event.
- Maintain wear history.
- Display wear count.
- Display last worn date.

### Outfit discovery

- Browse outfits.
- Filter outfits.
- Sort outfits.
- Discover underused outfits.

### Random picker

- Randomly select an existing outfit.
- Optionally respect active filters.

### Dashboard

- Quick access to wardrobe.
- Quick access to outfits.
- Quick access to favourites.
- Quick access to random outfit selection.
- Recently created outfits.
- Recently added clothing.

---

# 26. DEVELOPMENT APPROACH

Do not simply produce a static UI mockup.

Build a functional, full-stack application.

Work in a structured development process:

### Phase 1: Foundation

- Establish project architecture.
- Set up frontend.
- Set up database.
- Set up authentication.
- Set up storage.
- Create database schema.
- Establish user permissions.

### Phase 2: Wardrobe

- Build clothing upload.
- Build category system.
- Build wardrobe browsing.
- Build clothing item detail pages.
- Build editing and deletion.
- Build tagging.

### Phase 3: Outfit system

- Build outfit creation.
- Build outfit composition.
- Build outfit editing.
- Build outfit detail pages.
- Implement many-to-many relationships between outfits and clothing.

### Phase 4: Discovery

- Build My Outfits.
- Build filtering.
- Build sorting.
- Build item-based outfit discovery.
- Build favourites.

### Phase 5: Wear tracking

- Build wear event logging.
- Build wear counts.
- Build last-worn dates.
- Build wear history.
- Implement rotation sorting.

### Phase 6: Dashboard and random picker

- Build dashboard.
- Build recently added clothing.
- Build recently created outfits.
- Build random outfit picker.
- Implement filtered random selection.

### Phase 7: Polish

- Responsive design.
- Empty states.
- Error handling.
- Loading states.
- Accessibility.
- Performance.
- Security.
- Final visual refinement.

---

# 27. IMPLEMENTATION EXPECTATIONS

Before implementing, review the entire specification and establish a coherent architecture.

Do not make arbitrary architectural decisions that undermine future functionality.

Do not create disconnected pages that look functional but lack actual data integration.

Every core feature should be connected to the database.

The user must be able to create an account, upload their clothing, create outfits, reuse items across outfits, favourite outfits, track wear history and browse outfits through their clothing items.

Use realistic sample data only during development. The production application should use the authenticated user's own data.

Avoid excessive abstractions and unnecessary complexity.

Prioritise:

1. Functional correctness.
2. Clean architecture.
3. Excellent UX.
4. Visual quality.
5. Maintainability.
6. Security.
7. Responsiveness.

---

# 28. FINAL PRODUCT VISION

I Have Nothing should become the user's personal digital wardrobe.

A user should be able to upload everything they own, organise it, manually build outfits they like, access outfits through any clothing item, favourite their go-to combinations and track how often they wear them.

When they are standing in front of their wardrobe wondering what to wear, the website should make the answer easy.

The product should feel simple on the surface but be thoughtfully designed underneath.

**I Have Nothing. Your wardrobe says otherwise.**

Build this as a polished, functional, production-minded web application, not merely a concept or visual prototype.