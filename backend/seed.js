/**
 * سیدر دیتای ماک برای فروشگاه ویترین
 * -----------------------------------
 * این فایل رو در ریشه‌ی پروژه بک‌اند (کنار app.js و package.json) قرار بده، پوشه‌ی
 * seed-images (همین پکیج) رو هم کنارش (کنار همین seed.js) قرار بده و اجرا کن:
 *
 *   node seed.js
 *
 * این اسکریپت کالکشن‌های مرتبط رو پاک می‌کنه و دوباره با داده‌ی نمونه پر می‌کنه.
 * تصاویر واقعی (نه لینک خارجی) از پوشه‌ی seed-images داخل Public/ بک‌اند کپی می‌شن —
 * دقیقاً مثل چیزی که آپلود واقعی از طریق multer تولید می‌کنه — و فرانت از همون مسیر
 * ${SERVER_URL}/upload/<filename> نمایششون می‌ده.
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

import User from "./Modules/User/UserMd.js";
import Cart from "./Modules/Cart/CartMd.js";
import Brand from "./Modules/Brand/BrandMd.js";
import Category from "./Modules/Category/CategoryMd.js";
import Variant from "./Modules/Variant/VariantMd.js";
import Product from "./Modules/Product/ProductMd.js";
import ProductVariant from "./Modules/ProductVariant/ProductVariantMd.js";
import Slider from "./Modules/Slider/SliderMd.js";
import DiscountCode from "./Modules/DiscountCode/DiscountCodeMd.js";
import Address from "./Modules/Address/AddressMd.js";
import Comment from "./Modules/Comment/CommentMd.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_IMAGES_DIR = path.join(__dirname, "seed-images");
const PUBLIC_DIR = path.join(__dirname, "Public");
if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });

/**
 * تصویر آماده‌شده‌ی `<baseName>.jpg` رو از seed-images/ داخل Public/ بک‌اند کپی
 * می‌کنه (دقیقاً همون کاری که آپلود واقعی از طریق UploadCn.js انجام می‌ده) و فقط
 * نام فایل رو برمی‌گردونه — چون مدل‌ها (Product/Brand/Category/Slider) هم فقط
 * اسم فایل رو ذخیره می‌کنن، نه آدرس کامل.
 */
function useImage(baseName) {
  const srcFile = path.join(SEED_IMAGES_DIR, `${baseName}.jpg`);
  if (!fs.existsSync(srcFile)) {
    console.warn(`⚠️  تصویر ${baseName}.jpg در seed-images پیدا نشد، این آیتم بدون تصویر ذخیره می‌شه.`);
    return undefined;
  }
  const destFileName = `seed-${baseName}.jpg`;
  fs.copyFileSync(srcFile, path.join(PUBLIC_DIR, destFileName));
  return destFileName;
}

const PASSWORD = "12345678";

async function run() {
  if (!process.env.DATA_BASE) {
    console.error("متغیر DATA_BASE در .env تنظیم نشده. اول .env بک‌اند رو کامل کن.");
    process.exit(1);
  }
  await mongoose.connect(process.env.DATA_BASE);
  console.log("به دیتابیس وصل شد، در حال پاک‌سازی کالکشن‌های قبلی...");

  await Promise.all([
    User.deleteMany({}),
    Cart.deleteMany({}),
    Brand.deleteMany({}),
    Category.deleteMany({}),
    Variant.deleteMany({}),
    Product.deleteMany({}),
    ProductVariant.deleteMany({}),
    Slider.deleteMany({}),
    DiscountCode.deleteMany({}),
    Address.deleteMany({}),
    Comment.deleteMany({}),
  ]);

  const hashedPassword = bcryptjs.hashSync(PASSWORD, 10);

  console.log("در حال ساخت کاربران...");
  const [superAdmin, admin, user1, user2] = await User.create([
    { phoneNumber: "09120000001", password: hashedPassword, fullName: "مدیر کل", role: "superAdmin" },
    { phoneNumber: "09120000002", password: hashedPassword, fullName: "مدیر فروشگاه", role: "admin" },
    { phoneNumber: "09120000003", password: hashedPassword, fullName: "سارا احمدی", role: "user" },
    { phoneNumber: "09120000004", password: hashedPassword, fullName: "علی رضایی", role: "user" },
  ]);

  for (const u of [superAdmin, admin, user1, user2]) {
    const cart = await Cart.create({ userId: u._id });
    u.cartId = cart._id;
    await u.save();
  }

  console.log("در حال ساخت برندها...");
  const brands = await Brand.create([
    { title: "دیجی‌تک", image: useImage("brand-digitech"), isPublished: true },
    { title: "پوش‌لند", image: useImage("brand-poushland"), isPublished: true },
    { title: "کالای خانه", image: useImage("brand-khane"), isPublished: true },
    { title: "اسپرت پرو", image: useImage("brand-sportpro"), isPublished: true },
  ]);
  const [brandDigi, brandPoush, brandKhane, brandSport] = brands;

  console.log("در حال ساخت دسته‌بندی‌ها...");
  const categories = await Category.create([
    { title: "موبایل و تبلت", image: useImage("cat-mobile"), isPublished: true },
    { title: "پوشاک مردانه", image: useImage("cat-men"), isPublished: true },
    { title: "پوشاک زنانه", image: useImage("cat-women"), isPublished: true },
    { title: "لوازم خانگی", image: useImage("cat-home"), isPublished: true },
    { title: "کفش و کیف", image: useImage("cat-shoes"), isPublished: true },
    { title: "لوازم ورزشی", image: useImage("cat-sport"), isPublished: true },
  ]);
  const [catMobile, catMen, catWomen, catHome, catShoes, catSport] = categories;

  const [subTshirt, subPants] = await Category.create([
    { title: "تی‌شرت مردانه", supCategoryId: catMen._id, image: useImage("cat-tshirt"), isPublished: true },
    { title: "شلوار مردانه", supCategoryId: catMen._id, image: useImage("cat-pants"), isPublished: true },
  ]);

  console.log("در حال ساخت ویژگی‌های رنگ/سایز...");
  const colorValues = ["قرمز", "آبی", "مشکی", "سفید", "طوسی"];
  const sizeValues = ["S", "M", "L", "XL"];
  const colorVariants = await Variant.create(colorValues.map((value) => ({ type: "color", value })));
  const sizeVariants = await Variant.create(sizeValues.map((value) => ({ type: "size", value })));
  const colorByName = Object.fromEntries(colorVariants.map((v) => [v.value, v]));
  const sizeByName = Object.fromEntries(sizeVariants.map((v) => [v.value, v]));

  console.log("در حال ساخت محصولات و تنوع‌ها...");
  const productDefs = [
    {
      title: "گوشی موبایل گلکسی A55",
      slug: "phone-galaxy-a55",
      description: "گوشی هوشمند با نمایشگر AMOLED ۶.۶ اینچی، دوربین ۵۰ مگاپیکسلی و باتری ۵۰۰۰ میلی‌آمپر ساعتی.",
      brand: brandDigi,
      category: catMobile,
      tags: ["موبایل", "گلکسی", "اندروید"],
      info: [{ key: "حافظه داخلی", value: "۱۲۸ گیگابایت" }, { key: "رم", value: "۸ گیگابایت" }, { key: "گارانتی", value: "۱۸ ماهه" }],
      variants: [{ variant: colorByName["مشکی"], price: 18500000, discountPercent: 10, quantity: 12 }, { variant: colorByName["آبی"], price: 18500000, discountPercent: 10, quantity: 7 }],
    },
    {
      title: "هدفون بی‌سیم نویز‌کنسلینگ",
      slug: "headphone-anc",
      description: "هدفون روگوشی با قابلیت حذف نویز فعال، اتصال بلوتوث ۵.۳ و تا ۳۰ ساعت پخش موسیقی.",
      brand: brandDigi,
      category: catMobile,
      tags: ["هدفون", "بلوتوث", "صوتی"],
      info: [{ key: "نوع اتصال", value: "بلوتوث" }, { key: "مدت شارژدهی", value: "۳۰ ساعت" }],
      variants: [{ variant: colorByName["مشکی"], price: 3200000, discountPercent: 0, quantity: 20 }, { variant: colorByName["سفید"], price: 3200000, discountPercent: 15, quantity: 5 }],
    },
    {
      title: "تی‌شرت نخی یقه گرد",
      slug: "tshirt-cotton",
      description: "تی‌شرت آستین کوتاه از جنس نخ ۱۰۰٪ پنبه، دوخت درجه یک و رنگ‌ثابت.",
      brand: brandPoush,
      category: subTshirt,
      tags: ["پوشاک", "تیشرت", "مردانه"],
      info: [{ key: "جنس", value: "پنبه" }, { key: "کشور تولید", value: "ایران" }],
      variants: [
        { variant: sizeByName["M"], price: 450000, discountPercent: 0, quantity: 15 },
        { variant: sizeByName["L"], price: 450000, discountPercent: 20, quantity: 10 },
        { variant: sizeByName["XL"], price: 470000, discountPercent: 0, quantity: 6 },
      ],
    },
    {
      title: "شلوار جین اسلیم فیت",
      slug: "jeans-slimfit",
      description: "شلوار جین با برش اسلیم، پارچه انعطاف‌پذیر و دوام بالا برای استفاده روزمره.",
      brand: brandPoush,
      category: subPants,
      tags: ["پوشاک", "شلوار", "جین"],
      info: [{ key: "جنس", value: "دنیم" }, { key: "برش", value: "اسلیم فیت" }],
      variants: [{ variant: sizeByName["M"], price: 890000, discountPercent: 5, quantity: 9 }, { variant: sizeByName["L"], price: 890000, discountPercent: 5, quantity: 11 }],
    },
    {
      title: "مانتو اسپرت زنانه",
      slug: "manteau-sport",
      description: "مانتو اسپرت با پارچه لینن خنک، مناسب فصل بهار و تابستان.",
      brand: brandPoush,
      category: catWomen,
      tags: ["پوشاک", "زنانه", "مانتو"],
      info: [{ key: "جنس", value: "لینن" }, { key: "فصل", value: "بهار/تابستان" }],
      variants: [{ variant: colorByName["طوسی"], price: 980000, discountPercent: 0, quantity: 8 }, { variant: colorByName["مشکی"], price: 980000, discountPercent: 10, quantity: 14 }],
    },
    {
      title: "کیف دستی چرم زنانه",
      slug: "bag-leather",
      description: "کیف دستی از چرم طبیعی با طراحی مینیمال و جادار.",
      brand: brandPoush,
      category: catShoes,
      tags: ["کیف", "چرم", "زنانه"],
      info: [{ key: "جنس", value: "چرم طبیعی" }, { key: "رنگ", value: "متنوع" }],
      variants: [{ variant: colorByName["قرمز"], price: 1450000, discountPercent: 0, quantity: 6 }, { variant: colorByName["مشکی"], price: 1450000, discountPercent: 8, quantity: 9 }],
    },
    {
      title: "کفش رانینگ مردانه",
      slug: "shoe-running",
      description: "کفش ورزشی سبک با کفی طبی و تهویه مناسب، ایده‌آل برای دویدن روزانه.",
      brand: brandSport,
      category: catSport,
      tags: ["کفش", "ورزشی", "رانینگ"],
      info: [{ key: "جنس رویه", value: "مش تنفسی" }, { key: "کاربرد", value: "دویدن" }],
      variants: [
        { variant: sizeByName["M"], price: 2250000, discountPercent: 12, quantity: 10 },
        { variant: sizeByName["L"], price: 2250000, discountPercent: 12, quantity: 4 },
      ],
    },
    {
      title: "توپ فوتبال حرفه‌ای",
      slug: "ball-football",
      description: "توپ فوتبال سایز ۵ استاندارد مسابقات، دوخت دستی و دوام بالا.",
      brand: brandSport,
      category: catSport,
      tags: ["ورزشی", "فوتبال"],
      info: [{ key: "سایز", value: "۵" }, { key: "نوع دوخت", value: "دستی" }],
      variants: [{ variant: colorByName["سفید"], price: 650000, discountPercent: 0, quantity: 25 }],
    },
    {
      title: "مخلوط‌کن رومیزی ۸۰۰ وات",
      slug: "blender-800w",
      description: "مخلوط‌کن پرقدرت با ۳ سرعت متغیر و لیوان شیشه‌ای ۱.۵ لیتری.",
      brand: brandKhane,
      category: catHome,
      tags: ["لوازم خانگی", "آشپزخانه"],
      info: [{ key: "توان", value: "۸۰۰ وات" }, { key: "ظرفیت", value: "۱.۵ لیتر" }],
      variants: [{ variant: colorByName["سفید"], price: 1250000, discountPercent: 0, quantity: 13 }, { variant: colorByName["مشکی"], price: 1290000, discountPercent: 5, quantity: 8 }],
    },
    {
      title: "اتو بخار حرفه‌ای",
      slug: "iron-steam",
      description: "اتوی بخار با کف تفلون، بخار ضربه‌ای قوی و مخزن آب بزرگ.",
      brand: brandKhane,
      category: catHome,
      tags: ["لوازم خانگی", "اتو"],
      info: [{ key: "توان", value: "۲۲۰۰ وات" }, { key: "نوع کف", value: "تفلون" }],
      variants: [{ variant: colorByName["آبی"], price: 980000, discountPercent: 0, quantity: 17 }],
    },
    {
      title: "ساعت هوشمند مچی",
      slug: "smartwatch",
      description: "ساعت هوشمند با صفحه AMOLED، ردیابی سلامت و ضدآب تا ۵۰ متر.",
      brand: brandDigi,
      category: catMobile,
      tags: ["ساعت هوشمند", "پوشیدنی"],
      info: [{ key: "صفحه نمایش", value: "AMOLED" }, { key: "مقاومت آب", value: "۵۰ متر" }],
      variants: [{ variant: colorByName["مشکی"], price: 4200000, discountPercent: 18, quantity: 11 }, { variant: colorByName["سفید"], price: 4200000, discountPercent: 18, quantity: 3 }],
    },
    {
      title: "کوله پشتی لپ‌تاپ ضدآب",
      slug: "backpack-laptop",
      description: "کوله پشتی جادار مناسب لپ‌تاپ تا ۱۵.۶ اینچ با پارچه ضدآب و درگاه شارژ USB.",
      brand: brandSport,
      category: catShoes,
      tags: ["کوله پشتی", "لپ‌تاپ"],
      info: [{ key: "ظرفیت", value: "۲۵ لیتر" }, { key: "جنس", value: "پلی‌استر ضدآب" }],
      variants: [{ variant: colorByName["مشکی"], price: 890000, discountPercent: 0, quantity: 22 }, { variant: colorByName["طوسی"], price: 890000, discountPercent: 0, quantity: 16 }],
    },
    {
      title: "پیراهن رسمی مردانه",
      slug: "shirt-formal",
      description: "پیراهن آستین بلند با پارچه نخی، مناسب محیط کار و مراسم رسمی.",
      brand: brandPoush,
      category: catMen,
      tags: ["پوشاک", "رسمی", "پیراهن"],
      info: [{ key: "جنس", value: "نخ" }, { key: "یقه", value: "کلاسیک" }],
      variants: [{ variant: sizeByName["M"], price: 690000, discountPercent: 0, quantity: 12 }, { variant: sizeByName["L"], price: 690000, discountPercent: 10, quantity: 9 }],
    },
    {
      title: "تشک یوگا ضدلغزش",
      slug: "yoga-mat",
      description: "تشک یوگا با ضخامت ۶ میلی‌متر، رویه ضدلغزش و قابل حمل با کیف مخصوص.",
      brand: brandSport,
      category: catSport,
      tags: ["ورزشی", "یوگا"],
      info: [{ key: "ضخامت", value: "۶ میلی‌متر" }, { key: "جنس", value: "TPE" }],
      variants: [{ variant: colorByName["آبی"], price: 420000, discountPercent: 0, quantity: 30 }],
    },
    {
      title: "جاروبرقی بی‌سیم",
      slug: "vacuum-cordless",
      description: "جاروبرقی شارژی سبک با قدرت مکش بالا و مخزن قابل شست‌وشو.",
      brand: brandKhane,
      category: catHome,
      tags: ["لوازم خانگی", "نظافت"],
      info: [{ key: "مدت شارژدهی", value: "۴۵ دقیقه" }, { key: "وزن", value: "۱.۸ کیلوگرم" }],
      variants: [{ variant: colorByName["سفید"], price: 2650000, discountPercent: 7, quantity: 6 }],
    },
  ];

  const createdProducts = [];
  for (const def of productDefs) {
    const product = await Product.create({
      title: def.title,
      description: def.description,
      brandId: def.brand._id,
      categoryId: def.category._id,
      tags: def.tags,
      information: def.info,
      images: [useImage(`${def.slug}-1`), useImage(`${def.slug}-2`)].filter(Boolean),
      isPublished: true,
    });

    const variantDocs = await ProductVariant.create(
      def.variants.map((v) => ({
        productId: product._id,
        variantId: v.variant._id,
        price: v.price,
        discountPercent: v.discountPercent,
        quantity: v.quantity,
      })),
    );

    product.productVariantIds = variantDocs.map((v) => v._id);
    product.defaultProductVariantId = variantDocs[0]._id;
    await product.save();

    createdProducts.push({ product, variants: variantDocs });
  }

  console.log("در حال ساخت اسلایدرها...");
  await Slider.create([
    {
      title: "حراج ویژه تابستانه، تا ۳۰٪ تخفیف",
      image: useImage("slider-summer"),
      href: "https://example.com/summer-sale",
      path: "/products?sort=-createdAt",
      isPublished: true,
    },
    {
      title: `جدیدترین گوشی‌های موبایل رسید`,
      image: useImage("slider-mobile"),
      href: "https://example.com/mobile",
      path: `/products?categoryId=${catMobile._id}`,
      isPublished: true,
    },
    {
      title: "کالکشن جدید پوشاک فصل",
      image: useImage("slider-fashion"),
      href: "https://example.com/fashion",
      path: `/products?categoryId=${catMen._id}`,
      isPublished: true,
    },
  ]);

  console.log("در حال ساخت کدهای تخفیف...");
  const now = new Date();
  const in90days = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  await DiscountCode.create([
    { code: "WELCOME10", type: "percent", value: "10", minPrice: 0, startDate: now, endDate: in90days, maxUsedCount: 500, freeShipping: false, isPublished: true },
    { code: "SUMMER50K", type: "amount", value: "50000", minPrice: 500000, startDate: now, endDate: in90days, maxUsedCount: 200, freeShipping: false, isPublished: true },
    { code: "VIPSHIP", type: "percent", value: "5", minPrice: 0, startDate: now, endDate: in90days, maxUsedCount: 1000, freeShipping: true, isPublished: true },
  ]);

  console.log("در حال ساخت آدرس نمونه...");
  const address = await Address.create({
    userId: user1._id,
    title: "خانه",
    description: "خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲",
    city: "تهران",
    province: "تهران",
    postalCode: "1234567890",
    receiverFullName: "سارا احمدی",
    receiverPhoneNumber: "09120000003",
    NO: "12",
    lat: "35.7219",
    lng: "51.4103",
    floor: "3",
    units: "6",
  });
  user1.addressIds = [address._id];
  user1.boughtProductIds = [createdProducts[0].product._id];
  user1.favoriteProductIds = [createdProducts[1].product._id, createdProducts[5].product._id];
  await user1.save();

  console.log("در حال ساخت نظرات نمونه...");
  const reviewedProduct = createdProducts[0].product;
  const comment1 = await Comment.create({
    productId: reviewedProduct._id,
    userId: user1._id,
    content: "کیفیت دوربینش عالیه و باتری هم خوب دووم میاره. راضی بودم از خرید.",
    rate: 5,
    isBought: true,
    isPublished: true,
  });
  await Comment.create({
    productId: reviewedProduct._id,
    userId: admin._id,
    content: "ممنون از خرید شما و نظر خوبتون 🙏",
    replyTo: comment1._id,
    isReply: true,
    isPublished: true,
  });
  await Comment.create({
    productId: createdProducts[2].product._id,
    userId: user2._id,
    content: "سایزبندی دقیق بود و پارچه‌ش هم نخی و خنکه.",
    rate: 4,
    isBought: false,
    isPublished: true,
  });
  reviewedProduct.avgRating = 5;
  reviewedProduct.ratingCount = 1;
  await reviewedProduct.save();

  console.log("\nسید با موفقیت انجام شد ✅\n");
  console.log("حساب‌های نمونه (رمز عبور همه: 12345678):");
  console.log("  سوپر ادمین : 09120000001");
  console.log("  ادمین      : 09120000002");
  console.log("  کاربر ۱    : 09120000003 (سارا احمدی)");
  console.log("  کاربر ۲    : 09120000004 (علی رضایی)");
  console.log(`\n${createdProducts.length} محصول، ${brands.length} برند، ${categories.length + 2} دسته‌بندی، ۳ اسلایدر و ۳ کد تخفیف ساخته شد.`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("خطا در اجرای سید:", err);
  process.exit(1);
});
