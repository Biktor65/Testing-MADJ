// src/lib/strapi.ts
const STRAPI_URL = import.meta.env.STRAPI_URL || "http://localhost:1337";
const STRAPI_API_TOKEN = import.meta.env.STRAPI_API_TOKEN || "";
const POSTS_PER_PAGE = Number(import.meta.env.PUBLIC_POSTS_PER_PAGE) || 9;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface StrapiImage {
  data: {
    id: number;
    attributes: {
      url: string;
      alternativeText: string | null;
      width: number;
      height: number;
      formats?: {
        thumbnail?: { url: string };
        small?: { url: string };
        medium?: { url: string };
        large?: { url: string };
      };
    };
  } | null;
}

export interface Author {
  id: number;
  attributes: { name: string; bio: string; avatar: StrapiImage };
}

export interface Category {
  id: number;
  attributes: { name: string; slug: string };
}

export interface Post {
  id: number;
  attributes: {
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    date: string;
    coverImage: StrapiImage;
    category: { data: Category | null };
    author: { data: Author | null };
    tags?: string[];
    createdAt: string;
    updatedAt: string;
    publishedAt: string;
  };
}

export interface Page {
  id: number;
  attributes: {
    title: string;
    slug: string;
    content: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface StrapiListResponse<T> {
  data: T[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiSingleResponse<T> {
  data: T;
  meta: Record<string, unknown>;
}

// ── Mock data fallback ────────────────────────────────────────────────────────

const MOCK_CATEGORY: Category = {
  id: 1,
  attributes: { name: "General", slug: "general" },
};

const MOCK_AUTHOR: Author = {
  id: 1,
  attributes: { name: "Equipo Editorial", bio: "Redacción del sitio.", avatar: { data: null } },
};

function makeMockPost(n: number): Post {
  return {
    id: n,
    attributes: {
      title: `Artículo de ejemplo ${n}`,
      slug: `articulo-ejemplo-${n}`,
      excerpt: "Artículo de ejemplo. Conecta Strapi y agrega contenido real.",
      content: "<p>Contenido de ejemplo. Agrega posts en Strapi para ver contenido real.</p>",
      date: new Date(Date.now() - n * 86_400_000).toISOString(),
      coverImage: { data: null },
      category: { data: MOCK_CATEGORY },
      author: { data: MOCK_AUTHOR },
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
    },
  };
}

function mockList<T>(items: T[], page = 1, pageSize = 9): StrapiListResponse<T> {
  return {
    data: items,
    meta: { pagination: { page, pageSize, pageCount: Math.ceil(items.length / pageSize), total: items.length } },
  };
}

function buildMockResponse(path: string, params: Record<string, string>): unknown {
  const page = Number(params["pagination[page]"]) || 1;
  const pageSize = Number(params["pagination[pageSize]"]) || POSTS_PER_PAGE;

  if (path === "/posts") {
    const slug = params["filters[slug][$eq]"];
    if (slug) {
      const post = makeMockPost(1);
      post.attributes.slug = slug;
      return mockList([post]);
    }
    if (params["fields[0]"] === "slug") {
      return mockList(Array.from({ length: 3 }, (_, i) => makeMockPost(i + 1)));
    }
    return mockList(Array.from({ length: Math.min(pageSize, 6) }, (_, i) => makeMockPost(i + 1)), page, pageSize);
  }

  if (path === "/categories") {
    return mockList([
      MOCK_CATEGORY,
      { id: 2, attributes: { name: "Vlog", slug: "vlog" } },
      { id: 3, attributes: { name: "Análisis", slug: "analisis" } },
    ]);
  }

  if (path === "/pages") {
    return mockList([{
      id: 1,
      attributes: {
        title: "Nosotros",
        slug: "nosotros",
        content: "<p>Página de ejemplo. Agrega una página con slug <code>nosotros</code> en Strapi.</p>",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }]);
  }

  return mockList([]);
}

// ── Core fetch ────────────────────────────────────────────────────────────────

async function strapiRequest<T>(
  path: string,
  params: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`/api${path}`, STRAPI_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (STRAPI_API_TOKEN) headers["Authorization"] = `Bearer ${STRAPI_API_TOKEN}`;

  try {
    const res = await fetch(url.toString(), { headers });

    if (!res.ok) {
      const status = res.status;

      // 401 = permissions not set in Strapi → use mock + helpful message
      if (status === 401 || status === 403) {
        console.warn(
          `\n⚠️  Strapi returned ${status} for ${path}\n` +
          `   → Go to Strapi Admin → Settings → Roles → Public\n` +
          `   → Enable "find" and "findOne" for Post, Category, Author, Page\n` +
          `   → Click Save, then restart Astro\n` +
          `   Serving mock data in the meantime...\n`
        );
        return buildMockResponse(path, params) as T;
      }

      // 404 = collection doesn't exist yet → use mock + helpful message
      if (status === 404) {
        console.warn(
          `\n⚠️  Strapi returned 404 for ${path}\n` +
          `   → Make sure you created the collection type in Content-Type Builder\n` +
          `   Serving mock data in the meantime...\n`
        );
        return buildMockResponse(path, params) as T;
      }

      throw new Error(`Strapi error ${status}: ${path}`);
    }

    return res.json() as Promise<T>;
  } catch (err: any) {
    // ECONNREFUSED = Strapi not running at all
    const isOffline =
      err?.cause?.code === "ECONNREFUSED" ||
      err?.message?.includes("fetch failed") ||
      err?.message?.includes("ECONNREFUSED");

    if (isOffline) {
      console.warn(
        `\n⚠️  Strapi is not running at ${STRAPI_URL}\n` +
        `   → Start it with: npm run develop (in your Strapi folder)\n` +
        `   Serving mock data in the meantime...\n`
      );
      return buildMockResponse(path, params) as T;
    }

    throw err;
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getStrapiImageUrl(image: StrapiImage, size?: "small" | "medium" | "large"): string {
  const attrs = image?.data?.attributes;
  if (!attrs) return "/images/placeholder.jpg";
  const formatUrl = size && attrs.formats?.[size]?.url;
  const raw = formatUrl || attrs.url;
  return raw.startsWith("http") ? raw : `${STRAPI_URL}${raw}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ── Posts ─────────────────────────────────────────────────────────────────────

export async function getPosts(opts: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  sort?: string;
} = {}): Promise<StrapiListResponse<Post>> {
  const { page = 1, pageSize = POSTS_PER_PAGE, categorySlug, sort = "date:desc" } = opts;
  const params: Record<string, string> = {
    "populate[coverImage]": "true",
    "populate[category]": "true",
    "populate[author][populate][0]": "avatar",
    "pagination[page]": String(page),
    "pagination[pageSize]": String(pageSize),
    sort,
  };
  if (categorySlug) params["filters[category][slug][$eq]"] = categorySlug;
  return strapiRequest<StrapiListResponse<Post>>("/posts", params);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const res = await strapiRequest<StrapiListResponse<Post>>("/posts", {
    "filters[slug][$eq]": slug,
    "populate[coverImage]": "true",
    "populate[category]": "true",
    "populate[author][populate][0]": "avatar",
  });
  return res.data[0] ?? null;
}

export async function getAllPostSlugs(): Promise<string[]> {
  const res = await strapiRequest<StrapiListResponse<Post>>("/posts", {
    "fields[0]": "slug",
    "pagination[pageSize]": "1000",
  });
  return res.data.map((p) => p.attributes.slug);
}

export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const categorySlug = post.attributes.category?.data?.attributes?.slug;
  if (!categorySlug) return [];
  const res = await getPosts({ pageSize: limit + 1, categorySlug });
  return res.data.filter((p) => p.attributes.slug !== post.attributes.slug).slice(0, limit);
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  const res = await strapiRequest<StrapiListResponse<Category>>("/categories", {
    "pagination[pageSize]": "100",
  });
  return res.data;
}

// ── Pages ─────────────────────────────────────────────────────────────────────

export async function getPageBySlug(slug: string): Promise<Page | null> {
  const res = await strapiRequest<StrapiListResponse<Page>>("/pages", {
    "filters[slug][$eq]": slug,
  });
  return res.data[0] ?? null;
}

// ── Search ────────────────────────────────────────────────────────────────────

export async function searchPosts(query: string): Promise<Post[]> {
  const res = await strapiRequest<StrapiListResponse<Post>>("/posts", {
    "filters[$or][0][title][$containsi]": query,
    "filters[$or][1][excerpt][$containsi]": query,
    "populate[coverImage]": "true",
    "populate[category]": "true",
    "pagination[pageSize]": "20",
    sort: "date:desc",
  });
  return res.data;
}