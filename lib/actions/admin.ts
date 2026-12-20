"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { normalizeFa } from "@/lib/normalize";

export type AdminState = { error?: string; success?: string } | null;

const productSchema = z.object({
  name: z.string().trim().min(3, "نام محصول را کامل وارد کنید."),
  slug: z.string().trim().min(2, "نشانی محصول لازم است."),
  sku: z.string().trim().min(2, "کد کالا لازم است."),
  subtitle: z.string().trim().optional(),
  description: z.string().trim().min(10, "توضیحات محصول را کامل کنید."),
  price: z.coerce.number().int().min(1000, "قیمت معتبر نیست."),
  compareAtPrice: z.coerce.number().int().optional(),
  stock: z.coerce.number().int().min(0),
  categoryId: z.string().min(1, "دسته‌بندی را انتخاب کنید."),
  brandId: z.string().optional(),
  badge: z.string().trim().optional(),
  colors: z.string().optional(),
  images: z.string().optional(),
  materials: z.string().trim().optional(),
  dimensions: z.string().trim().optional(),
  specs: z.string().optional(),
});

function parseSpecs(raw?: string): Record<string, string> {
  if (!raw) return {};
  const out: Record<string, string> = {};
  raw.split("\n").forEach((line) => {
    const [key, ...rest] = line.split(":");
    if (key?.trim() && rest.join(":").trim()) out[key.trim()] = rest.join(":").trim();
  });
  return out;
}

export async function saveProductAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;

  const parsed = productSchema.safeParse({
    name: formData.get("name")?.toString() ?? "",
    slug: formData.get("slug")?.toString().trim().toLowerCase() ?? "",
    sku: formData.get("sku")?.toString().trim() ?? "",
    subtitle: formData.get("subtitle")?.toString() ?? "",
    description: formData.get("description")?.toString() ?? "",
    price: formData.get("price")?.toString() ?? "",
    compareAtPrice: formData.get("compareAtPrice")?.toString() || undefined,
    stock: formData.get("stock")?.toString() ?? "0",
    categoryId: formData.get("categoryId")?.toString() ?? "",
    brandId: formData.get("brandId")?.toString() || undefined,
    badge: formData.get("badge")?.toString() ?? "",
    colors: formData.get("colors")?.toString() ?? "",
    images: formData.get("images")?.toString() ?? "",
    materials: formData.get("materials")?.toString() ?? "",
    dimensions: formData.get("dimensions")?.toString() ?? "",
    specs: formData.get("specs")?.toString() ?? "",
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return { error: "دسته‌بندی معتبر نیست." };

  const colors = (data.colors || "")
    .split(/[,،]/)
    .map((c) => c.trim())
    .filter(Boolean);
  const images = (data.images || "")
    .split(/[\n,]/)
    .map((u) => u.trim())
    .filter(Boolean);

  const searchText = normalizeFa(
    [data.name, data.subtitle, category.name, data.materials, colors.join(" ")].join(" "),
  );

  const payload = {
    name: data.name,
    slug: data.slug,
    sku: data.sku,
    subtitle: data.subtitle || null,
    description: data.description,
    price: data.price,
    compareAtPrice: data.compareAtPrice ?? null,
    stock: data.stock,
    badge: data.badge || null,
    colors,
    materials: data.materials || null,
    dimensions: data.dimensions || null,
    specs: parseSpecs(data.specs),
    categoryId: data.categoryId,
    brandId: data.brandId || null,
    searchText,
    isFeatured: formData.get("isFeatured") === "on",
    isBestSeller: formData.get("isBestSeller") === "on",
    isActive: formData.get("isActive") === "on",
  };

  try {
    if (id) {
      await prisma.product.update({ where: { id }, data: payload });
      if (images.length) {
        await prisma.productImage.deleteMany({ where: { productId: id } });
        await prisma.productImage.createMany({
          data: images.map((url, i) => ({ productId: id, url, alt: data.name, sortOrder: i })),
        });
      }
    } else {
      await prisma.product.create({
        data: {
          ...payload,
          images: {
            create: (images.length ? images : ["/images/products/notebooks.svg"]).map((url, i) => ({
              url,
              alt: data.name,
              sortOrder: i,
            })),
          },
        },
      });
    }
  } catch (error) {
    return { error: "ذخیره محصول انجام نشد. ممکن است نشانی یا کد کالا تکراری باشد." };
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  return { success: id ? "محصول به‌روزرسانی شد." : "محصول جدید ساخته شد." };
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  await prisma.product.delete({ where: { id } }).catch(async () => {
    await prisma.product.update({ where: { id }, data: { isActive: false } });
  });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true as const };
}

export async function toggleProductActiveAction(id: string) {
  await requireAdmin();
  const product = await prisma.product.findUnique({ where: { id }, select: { isActive: true } });
  if (!product) return { ok: false as const };
  await prisma.product.update({ where: { id }, data: { isActive: !product.isActive } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true as const, isActive: !product.isActive };
}

export async function saveCategoryAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;
  const name = formData.get("name")?.toString().trim() ?? "";
  const slug = formData.get("slug")?.toString().trim().toLowerCase() ?? "";
  const color = formData.get("color")?.toString() || "#F3EBFB";
  const image = formData.get("image")?.toString().trim() || null;
  const description = formData.get("description")?.toString().trim() || null;
  const sortOrder = Number(formData.get("sortOrder")) || 0;

  if (name.length < 2) return { error: "نام دسته‌بندی را وارد کنید." };
  if (!/^[a-z0-9-]+$/.test(slug)) return { error: "نشانی دسته باید فقط حروف انگلیسی، عدد و خط تیره باشد." };

  try {
    if (id) {
      await prisma.category.update({
        where: { id },
        data: { name, slug, color, image, description, sortOrder },
      });
    } else {
      await prisma.category.create({ data: { name, slug, color, image, description, sortOrder } });
    }
  } catch {
    return { error: "این نشانی قبلاً استفاده شده است." };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { success: "دسته‌بندی ذخیره شد." };
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) return { ok: false as const, error: "این دسته محصول دارد و قابل حذف نیست." };
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  return { ok: true as const };
}

export async function saveBrandAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;
  const name = formData.get("name")?.toString().trim() ?? "";
  const slug = formData.get("slug")?.toString().trim().toLowerCase() ?? "";
  const description = formData.get("description")?.toString().trim() || null;
  const logo = formData.get("logo")?.toString().trim() || null;

  if (name.length < 2) return { error: "نام برند را وارد کنید." };
  if (!/^[a-z0-9-]+$/.test(slug)) return { error: "نشانی برند باید فقط حروف انگلیسی، عدد و خط تیره باشد." };

  try {
    if (id) await prisma.brand.update({ where: { id }, data: { name, slug, description, logo } });
    else await prisma.brand.create({ data: { name, slug, description, logo } });
  } catch {
    return { error: "این نشانی قبلاً استفاده شده است." };
  }

  revalidatePath("/admin/brands");
  return { success: "برند ذخیره شد." };
}

export async function deleteBrandAction(id: string) {
  await requireAdmin();
  await prisma.brand.delete({ where: { id } });
  revalidatePath("/admin/brands");
  return { ok: true as const };
}

export async function updateOrderStatusAction(orderId: string, status: string, paymentStatus?: string) {
  await requireAdmin();
  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: status as never,
      ...(paymentStatus ? { paymentStatus: paymentStatus as never } : {}),
    },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true as const };
}

export async function saveHeroSlideAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;
  const payload = {
    title: formData.get("title")?.toString().trim() ?? "",
    subtitle: formData.get("subtitle")?.toString().trim() ?? "",
    badge: formData.get("badge")?.toString().trim() || null,
    ctaLabel: formData.get("ctaLabel")?.toString().trim() ?? "مشاهده محصولات",
    ctaHref: formData.get("ctaHref")?.toString().trim() ?? "/products",
    image: formData.get("image")?.toString().trim() ?? "",
    theme: formData.get("theme")?.toString() || "blue",
    sortOrder: Number(formData.get("sortOrder")) || 0,
    isActive: formData.get("isActive") === "on",
  };
  if (!payload.title || !payload.image) return { error: "عنوان و تصویر اسلاید لازم است." };

  if (id) await prisma.heroSlide.update({ where: { id }, data: payload });
  else await prisma.heroSlide.create({ data: payload });

  revalidatePath("/admin/content");
  revalidatePath("/");
  return { success: "اسلاید ذخیره شد." };
}

export async function saveBannerAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;
  const payload = {
    title: formData.get("title")?.toString().trim() ?? "",
    description: formData.get("description")?.toString().trim() ?? "",
    ctaLabel: formData.get("ctaLabel")?.toString().trim() ?? "مشاهده",
    ctaHref: formData.get("ctaHref")?.toString().trim() ?? "/products",
    image: formData.get("image")?.toString().trim() ?? "",
    theme: formData.get("theme")?.toString() || "pink",
    sortOrder: Number(formData.get("sortOrder")) || 0,
    isActive: formData.get("isActive") === "on",
  };
  if (!payload.title || !payload.image) return { error: "عنوان و تصویر بنر لازم است." };

  if (id) await prisma.promotionalBanner.update({ where: { id }, data: payload });
  else await prisma.promotionalBanner.create({ data: payload });

  revalidatePath("/admin/content");
  revalidatePath("/");
  return { success: "بنر ذخیره شد." };
}

export async function saveCampaignAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;
  const title = formData.get("title")?.toString().trim() ?? "";
  const endsAt = formData.get("endsAt")?.toString();
  if (!title) return { error: "عنوان کمپین لازم است." };
  if (!endsAt) return { error: "تاریخ پایان کمپین لازم است." };

  const payload = {
    title,
    description: formData.get("description")?.toString().trim() || null,
    image: formData.get("image")?.toString().trim() || null,
    ctaLabel: formData.get("ctaLabel")?.toString().trim() || null,
    ctaHref: formData.get("ctaHref")?.toString().trim() || null,
    endsAt: new Date(endsAt),
    isActive: formData.get("isActive") === "on",
  };

  if (id) await prisma.campaign.update({ where: { id }, data: payload });
  else await prisma.campaign.create({ data: payload });

  revalidatePath("/admin/content");
  revalidatePath("/");
  return { success: "کمپین ذخیره شد." };
}

export async function saveBlogPostAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = formData.get("id")?.toString() || null;
  const title = formData.get("title")?.toString().trim() ?? "";
  const slug = formData.get("slug")?.toString().trim().toLowerCase() ?? "";
  const excerpt = formData.get("excerpt")?.toString().trim() ?? "";
  const content = formData.get("content")?.toString().trim() ?? "";
  const image = formData.get("image")?.toString().trim() ?? "";
  const categoryId = formData.get("categoryId")?.toString() || null;

  if (title.length < 5) return { error: "عنوان مقاله را کامل وارد کنید." };
  if (!/^[a-z0-9-]+$/.test(slug)) return { error: "نشانی مقاله باید فقط حروف انگلیسی، عدد و خط تیره باشد." };
  if (content.length < 50) return { error: "متن مقاله باید حداقل ۵۰ کاراکتر باشد." };

  const payload = {
    title,
    slug,
    excerpt,
    content,
    image: image || "/images/products/notebooks.svg",
    categoryId,
    isPublished: formData.get("isPublished") === "on",
    readMinutes: Math.max(2, Math.round(content.length / 900)),
    publishedAt: new Date(),
  };

  try {
    if (id) await prisma.blogPost.update({ where: { id }, data: payload });
    else await prisma.blogPost.create({ data: payload });
  } catch {
    return { error: "این نشانی قبلاً استفاده شده است." };
  }

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: "مقاله ذخیره شد." };
}

export async function deleteBlogPostAction(id: string) {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { ok: true as const };
}

export async function deleteSubscriberAction(id: string) {
  await requireAdmin();
  await prisma.newsletterSubscriber.delete({ where: { id } });
  revalidatePath("/admin/content");
  return { ok: true as const };
}
