# Astro JAMstack Site

A modern JAMstack website built with **Astro**, **Tailwind CSS**, and **Strapi** as headless CMS.

---

## Tech Stack

| Layer     | Technology                |
|-----------|---------------------------|
| Frontend  | Astro 4 (static output)   |
| Styling   | Tailwind CSS + Typography |
| CMS       | Strapi v4 (self-hosted)   |
| Fonts     | Playfair Display + DM Sans|

---

## Project Structure

```
src/
├── components/
│   ├── blog/
│   │   └── PostCard.astro        # Universal post card (featured + grid)
│   ├── layout/
│   │   ├── Navbar.astro          # Sticky navbar w/ mobile menu
│   │   └── Footer.astro
│   └── ui/
│       ├── Pagination.astro      # Smart page range pagination
│       └── CategoryFilter.astro  # Category pill filters
├── layouts/
│   └── BaseLayout.astro          # HTML shell + SEO meta + OG
├── lib/
│   └── strapi.ts                 # API client + typed fetchers
├── pages/
│   ├── index.astro               # Home page
│   ├── nosotros.astro            # About page
│   ├── faq.astro                 # FAQ (accordion)
│   ├── contacto.astro            # Contact form
│   ├── buscar.astro              # Search results
│   ├── noticias/
│   │   ├── index.astro           # Blog listing w/ pagination + filter
│   │   └── [slug].astro          # Individual post + related posts
│   └── vlog/
│       ├── index.astro           # Vlog listing
│       └── [slug].astro          # Individual vlog post
└── styles/
    └── global.css                # Tailwind directives + animations
```

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in STRAPI_URL and STRAPI_API_TOKEN
```

### 3. Set up Strapi

Create these **Collection Types** in Strapi:

#### Post
| Field       | Type       | Notes                     |
|-------------|------------|---------------------------|
| title       | Text       | Required                  |
| slug        | UID        | From `title`              |
| content     | Rich Text  | Long text (Markdown/HTML) |
| excerpt     | Text       | Short description         |
| coverImage  | Media      | Single image              |
| date        | DateTime   |                           |
| category    | Relation   | Many-to-one → Category    |
| author      | Relation   | Many-to-one → Author      |
| tags        | JSON       | Optional string array     |

#### Category
| Field | Type |
|-------|------|
| name  | Text |
| slug  | UID  |

#### Author
| Field  | Type   |
|--------|--------|
| name   | Text   |
| bio    | Text   |
| avatar | Media  |

#### Page
| Field   | Type      |
|---------|-----------|
| title   | Text      |
| slug    | UID       |
| content | Rich Text |

Create a **"vlog"** category in Strapi — vlog posts use the same `Post` model, filtered by that category.

### 4. Enable Strapi API permissions

In Strapi Admin → Settings → Roles → Public:
- `post`: find, findOne ✓
- `category`: find ✓
- `author`: find ✓
- `page`: find, findOne ✓

### 5. Run development server

```bash
npm run dev
# → http://localhost:4321
```

### 6. Build for production

```bash
npm run build
npm run preview
```

---

## Contact Form

The `/contacto` page submits to `/api/contact` by default. Update the `FORM_ENDPOINT` in `contacto.astro` to:
- [Formspree](https://formspree.io): `https://formspree.io/f/YOUR_ID`
- Netlify Forms: use `netlify` attribute on the form
- Custom API route (Astro SSR mode)

---

## Adding New Pages from Strapi

1. Create a `Page` entry in Strapi with the desired slug (e.g. `equipo`)
2. Add a new `.astro` file in `src/pages/` that calls `getPageBySlug("equipo")`
3. Render `page.attributes.content` with `set:html`

---

## Environment Variables

| Variable                 | Description                         |
|--------------------------|-------------------------------------|
| `STRAPI_URL`             | Full URL of your Strapi instance    |
| `STRAPI_API_TOKEN`       | Read-only API token from Strapi     |
| `PUBLIC_SITE_NAME`       | Site name shown in navbar/title     |
| `PUBLIC_SITE_URL`        | Canonical base URL for SEO          |
| `PUBLIC_POSTS_PER_PAGE`  | Number of posts per listing page    |
