import { PrismaClient, Role, SellerStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 شروع Seed دیتابیس روژا گروپ...");

  // 1) کاربران
  const adminPassword = await bcrypt.hash("Admin@123456", 10);
  const sellerPassword = await bcrypt.hash("Seller@123456", 10);
  const userPassword = await bcrypt.hash("User@123456", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@rozha.ir" },
    update: { role: Role.ADMIN, password: adminPassword, isActive: true },
    create: {
      name: "مدیر روژا",
      email: "admin@rozha.ir",
      phone: "09120000000",
      password: adminPassword,
      role: Role.ADMIN,
      isActive: true,
      points: 1000,
    },
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: "seller@rozha.ir" },
    update: { role: Role.SELLER, password: sellerPassword, isActive: true },
    create: {
      name: "مدیر فروشگاه رزا",
      email: "seller@rozha.ir",
      phone: "09121111111",
      password: sellerPassword,
      role: Role.SELLER,
      isActive: true,
    },
  });

  const normalUser = await prisma.user.upsert({
    where: { email: "user@rozha.ir" },
    update: { role: Role.USER, password: userPassword, isActive: true },
    create: {
      name: "سارا محمدی",
      email: "user@rozha.ir",
      phone: "09122222222",
      password: userPassword,
      role: Role.USER,
      isActive: true,
      points: 250,
    },
  });

  // 2) فروشنده
  const seller = await prisma.seller.upsert({
    where: { userId: sellerUser.id },
    update: { status: SellerStatus.APPROVED },
    create: {
      userId: sellerUser.id,
      shopName: "فروشگاه آرایشی رزا",
      slug: "roza-beauty",
      description: "فروشگاه تخصصی لوازم آرایشی و مراقبت پوست اورجینال",
      status: SellerStatus.APPROVED,
      commission: 10,
      rating: 4.8,
    },
  });

  // 3) دسته‌بندی‌های والد
  const skinCare = await prisma.category.upsert({
    where: { slug: "skin-care" },
    update: {},
    create: { name: "مراقبت از پوست", slug: "skin-care", icon: "✨", sortOrder: 1 },
  });

  const makeup = await prisma.category.upsert({
    where: { slug: "makeup" },
    update: {},
    create: { name: "آرایش صورت", slug: "makeup", icon: "💄", sortOrder: 2 },
  });

  const hairCare = await prisma.category.upsert({
    where: { slug: "hair-care" },
    update: {},
    create: { name: "مراقبت از مو", slug: "hair-care", icon: "💇‍♀️", sortOrder: 3 },
  });

  const perfume = await prisma.category.upsert({
    where: { slug: "perfume" },
    update: {},
    create: { name: "عطر و ادکلن", slug: "perfume", icon: "🌸", sortOrder: 4 },
  });

  const hygiene = await prisma.category.upsert({
    where: { slug: "hygiene" },
    update: {},
    create: { name: "بهداشت شخصی", slug: "hygiene", icon: "🧼", sortOrder: 5 },
  });

  const nail = await prisma.category.upsert({
    where: { slug: "nail" },
    update: {},
    create: { name: "لوازم ناخن", slug: "nail", icon: "💅", sortOrder: 6 },
  });

  // 4) زیردسته‌ها (نردبانی)
  const subCategories = [
    { name: "ضدآفتاب", slug: "sunscreen", parentId: skinCare.id, icon: "☀️" },
    { name: "سرم و کرم", slug: "serum-cream", parentId: skinCare.id, icon: "🧴" },
    { name: "کرم پودر", slug: "foundation", parentId: makeup.id, icon: "🪞" },
    { name: "رژ لب", slug: "lipstick", parentId: makeup.id, icon: "💋" },
    { name: "شامپو و ماسک", slug: "shampoo", parentId: hairCare.id, icon: "🧖‍♀️" },
    { name: "عطر زنانه", slug: "women-perfume", parentId: perfume.id, icon: "🌷" },
    { name: "عطر مردانه", slug: "men-perfume", parentId: perfume.id, icon: "🌿" },
    { name: "لاک ناخن", slug: "nail-polish", parentId: nail.id, icon: "💅" },
  ];

  for (const sc of subCategories) {
    await prisma.category.upsert({
      where: { slug: sc.slug },
      update: { parentId: sc.parentId },
      create: { ...sc, sortOrder: 1 },
    });
  }

  // 5) برندها
  const brandNames = [
    { name: "اوردینری", slug: "the-ordinary", country: "کانادا" },
    { name: "لافارر", slug: "lafarrerr", country: "ایران" },
    { name: "میبلین", slug: "maybelline", country: "آمریکا" },
    { name: "لورآل", slug: "loreal", country: "فرانسه" },
    { name: "نایس", slug: "nice", country: "ایران" },
  ];

  const brands = [];
  for (const b of brandNames) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {},
      create: b,
    });
    brands.push(brand);
  }

  // 6) محصولات نمونه
  const serumCat = await prisma.category.findUnique({ where: { slug: "serum-cream" } });
  const sunscreenCat = await prisma.category.findUnique({ where: { slug: "sunscreen" } });
  const lipstickCat = await prisma.category.findUnique({ where: { slug: "lipstick" } });
  const shampooCat = await prisma.category.findUnique({ where: { slug: "shampoo" } });
  const perfumeCat = await prisma.category.findUnique({ where: { slug: "women-perfume" } });

  const productsData = [
    {
      name: "سرم ویتامین C روشن‌کننده اوردینری 30ml",
      slug: "vitamin-c-serum-30ml",
      description: "سرم ویتامین C خالص با فرمولاسیون سبک برای روشن‌کنندگی پوست و کاهش لک‌های تیره.",
      shortDesc: "روشن‌کننده و ضدلک قوی",
      categoryId: serumCat?.id || skinCare.id,
      brandId: brands[0].id,
      price: 890000,
      discountPrice: 749000,
      discountPercent: 16,
      stock: 42,
      sku: "RZ-SER-001",
      images: [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800",
        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800",
      ],
      thumbnail: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600",
      skinType: "همه انواع پوست",
      volume: "30ml",
      madeIn: "کانادا",
      isOrganic: true,
      isCrueltyFree: true,
      isFeatured: true,
      rating: 4.7,
      ratingCount: 128,
      soldCount: 340,
    },
    {
      name: "کرم ضدآفتاب رنگی لافارر SPF50",
      slug: "lafarrerr-sunscreen-spf50",
      description: "کرم ضدآفتاب رنگی با پوشش طبیعی، محافظت بالا در برابر اشعه UVA/UVB و مناسب استفاده روزانه.",
      shortDesc: "ضدآفتاب رنگی SPF50",
      categoryId: sunscreenCat?.id || skinCare.id,
      brandId: brands[1].id,
      price: 420000,
      discountPrice: 365000,
      discountPercent: 13,
      stock: 85,
      sku: "RZ-SUN-002",
      images: [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800",
      ],
      thumbnail: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600",
      skinType: "پوست چرب و مختلط",
      volume: "50ml",
      madeIn: "ایران",
      isFeatured: true,
      rating: 4.5,
      ratingCount: 86,
      soldCount: 210,
    },
    {
      name: "رژ لب مات میبلین مدل SuperStay",
      slug: "maybelline-matte-lipstick",
      description: "رژ لب مایع مات با ماندگاری بالا تا ۱۶ ساعت، بدون خشکی و با پوشش کامل.",
      shortDesc: "ماندگاری بالا و مات",
      categoryId: lipstickCat?.id || makeup.id,
      brandId: brands[2].id,
      price: 560000,
      discountPrice: 498000,
      discountPercent: 11,
      stock: 30,
      sku: "RZ-LIP-003",
      images: [
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800",
      ],
      thumbnail: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600",
      volume: "5ml",
      madeIn: "آمریکا",
      isCrueltyFree: true,
      isFeatured: true,
      rating: 4.8,
      ratingCount: 215,
      soldCount: 520,
    },
    {
      name: "شامپو تقویت‌کننده مو نایس با عصاره گیاهی",
      slug: "nice-herbal-shampoo",
      description: "شامپو ملایم بدون سولفات مناسب موهای خشک و آسیب‌دیده، حاوی عصاره‌های طبیعی گیاهی.",
      shortDesc: "بدون سولفات و تقویت‌کننده",
      categoryId: shampooCat?.id || hairCare.id,
      brandId: brands[4].id,
      price: 195000,
      stock: 120,
      sku: "RZ-SHM-004",
      images: [
        "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=800",
      ],
      thumbnail: "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=600",
      volume: "400ml",
      madeIn: "ایران",
      isOrganic: true,
      rating: 4.3,
      ratingCount: 44,
      soldCount: 95,
    },
    {
      name: "ادکلن زنانه گل رز فرانسوی لورآل 100ml",
      slug: "loreal-rose-perfume-100ml",
      description: "عطر زنانه با رایحه گل رز و نت‌های میوه‌ای، ماندگاری طولانی و مناسب استفاده روزانه و مجلسی.",
      shortDesc: "رایحه گل رز و ماندگاری بالا",
      categoryId: perfumeCat?.id || perfume.id,
      brandId: brands[3].id,
      price: 2450000,
      discountPrice: 2150000,
      discountPercent: 12,
      stock: 18,
      sku: "RZ-PRF-005",
      images: [
        "https://images.unsplash.com/photo-1541643600914-78b084683601?w=800",
      ],
      thumbnail: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600",
      volume: "100ml",
      madeIn: "فرانسه",
      isFeatured: true,
      rating: 4.9,
      ratingCount: 310,
      soldCount: 610,
    },
  ];

  for (const p of productsData) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        price: p.price,
        discountPrice: p.discountPrice ?? null,
        discountPercent: p.discountPercent ?? 0,
        stock: p.stock,
        isFeatured: p.isFeatured ?? false,
        isActive: true,
      },
      create: {
        ...p,
        sellerId: seller.id,
        images: p.images,
        isActive: true,
      },
    });
  }

  // 7) کد تخفیف نمونه
  await prisma.coupon.upsert({
    where: { code: "ROZHA10" },
    update: { isActive: true },
    create: {
      code: "ROZHA10",
      description: "تخفیف ۱۰٪ اولین خرید روژا گروپ",
      discountPercent: 10,
      minAmount: 300000,
      maxDiscount: 200000,
      usageLimit: 1000,
      perUserLimit: 1,
      isActive: true,
    },
  });

  // 8) اعلان خوش‌آمد برای کاربر عادی
  await prisma.notification.create({
    data: {
      userId: normalUser.id,
      title: "به روژا گروپ خوش آمدید 🌸",
      message: "با کد تخفیف ROZHA10 از ۱۰٪ تخفیف اولین خرید خود بهره‌مند شوید.",
      link: "/",
    },
  });

  // 9) لاگ اولیه ادمین
  await prisma.adminLog.create({
    data: {
      userId: admin.id,
      action: "SEED_DATABASE",
      details: "اجرای اولیه Seed پروژه روژا گروپ (فاز ۲)",
    },
  });

  console.log("✅ Seed با موفقیت انجام شد!");
  console.log("👑 Admin: admin@rozha.ir / Admin@123456");
  console.log("🏪 Seller: seller@rozha.ir / Seller@123456");
  console.log("👤 User: user@rozha.ir / User@123456");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
