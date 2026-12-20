// In-browser stand-in for the Express API, used only by the static demo build.
// `src/lib/api.js` delegates here when `window.__AUTODRIVE_STATIC__` is set, so
// every page, context and component keeps calling the same `api.get/post/...`
// helpers. Catalogue data comes from `assets/js/demo-data.js` (a snapshot of the
// real database); anything a visitor changes (cart, wishlist, session, new
// orders, addresses) lives in localStorage.

const PREFIX = 'autodrive_demo_';
const KEYS = {
  session: `${PREFIX}session`,
  cart: `${PREFIX}cart`,
  wishlist: `${PREFIX}wishlist`,
  orders: `${PREFIX}orders`,
  addresses: `${PREFIX}addresses`,
};

const memory = {};

export const isStaticDemo = () =>
  typeof window !== 'undefined' && Boolean(window.__AUTODRIVE_STATIC__);

const readStore = (key, fallback) => {
  if (key in memory) return memory[key];
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      memory[key] = parsed;
      return parsed;
    }
  } catch {
    /* storage unavailable (private mode / file://) — fall back to memory */
  }
  return fallback;
};

const writeStore = (key, value) => {
  memory[key] = value;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
  return value;
};

const EMPTY_DATA = {
  products: [],
  productDetails: {},
  categories: [],
  brands: [],
  vehicles: [],
  banners: [],
  reviews: [],
  settings: {},
  customerProfile: null,
  customerOrders: [],
  customerOrderDetails: {},
  addresses: [],
  wishlist: [],
  adminProfile: null,
  demoAccounts: [],
  admin: {
    stats: {},
    products: [],
    orders: [],
    orderDetails: {},
    customers: [],
    categories: [],
    brands: [],
    banners: [],
    coupons: [],
    reviews: {},
    newsletter: [],
    messages: [],
    settings: {},
  },
};

const data = () => (typeof window !== 'undefined' && window.__AUTODRIVE_DATA__) || EMPTY_DATA;

const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return Promise.reject(error);
};

const DEMO_READ_ONLY = 'این نسخه نمایشی است؛ تغییرات ذخیره نمی‌شوند.';

// --- catalogue helpers -----------------------------------------------------

const productById = (id) => data().products.find((p) => p.id === Number(id)) || null;
const productBySlug = (slug) => data().products.find((p) => p.slug === slug) || null;

const vehiclesOf = (product) => {
  const detail = data().productDetails[product.slug];
  return detail?.vehicles || [];
};

const inVehicle = (product, make, model) =>
  vehiclesOf(product).some((v) => v.make === make && v.model === model);

const inYear = (product, year) =>
  vehiclesOf(product).some((v) => year >= v.yearFrom && year <= v.yearTo);

const SORTS = {
  newest: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || b.id - a.id,
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  popular: (a, b) => b.soldCount - a.soldCount || b.reviewCount - a.reviewCount,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  discount: (a, b) => (b.comparePrice || 0) - b.price - ((a.comparePrice || 0) - a.price),
  relevance: (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.soldCount - a.soldCount || a.id - b.id,
};

function listProducts(params) {
  const search = (params.get('search') || '').trim().toLowerCase();
  const category = params.get('category') || '';
  const brands = (params.get('brand') || '').split(',').filter(Boolean);
  const [make, model] = (params.get('vehicle') || '').split('|');
  const year = Number(params.get('year') || 0);
  const minPrice = Number(params.get('minPrice') || 0);
  const maxPrice = Number(params.get('maxPrice') || 0);
  const rating = Number(params.get('rating') || 0);
  const limit = Math.min(Math.max(Number(params.get('limit')) || 12, 1), 48);
  const page = Math.max(Number(params.get('page')) || 1, 1);

  let items = data().products.filter((p) => {
    if (search) {
      const haystack = [p.name, p.sku, p.shortDesc, p.brand?.name, p.category?.name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    if (category && p.category?.slug !== category) return false;
    if (brands.length && !brands.includes(p.brand?.slug)) return false;
    if (make && model && !inVehicle(p, make, model)) return false;
    if (year && !inYear(p, year)) return false;
    if (minPrice && p.price < minPrice) return false;
    if (maxPrice && p.price > maxPrice) return false;
    if (params.get('inStock') === '1' && !(p.stock > 0)) return false;
    if (rating && p.rating < rating) return false;
    if (params.get('featured') === '1' && !p.isFeatured) return false;
    if (params.get('discounted') === '1' && !(p.comparePrice && p.comparePrice > p.price)) return false;
    return true;
  });

  items = items.sort(SORTS[params.get('sort')] || SORTS.relevance);
  const total = items.length;
  return {
    items: items.slice((page - 1) * limit, page * limit),
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
    limit,
  };
}

function suggestProducts(term) {
  const q = term.trim().toLowerCase();
  if (q.length < 2) return { items: [] };
  const items = data()
    .products.filter((p) =>
      [p.name, p.sku, p.brand?.name, p.category?.name].filter(Boolean).join(' ').toLowerCase().includes(q)
    )
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      sku: p.sku,
      image: p.image,
      price: p.price,
      comparePrice: p.comparePrice,
      inStock: p.stock > 0,
      brand: p.brand?.name,
      category: p.category?.name,
    }));
  return { items };
}

// --- session ---------------------------------------------------------------

const session = () => readStore(KEYS.session, null);
const currentUser = () => session()?.user || null;

const login = ({ email, password }) => {
  const account = (data().demoAccounts || []).find(
    (a) => a.email.toLowerCase() === String(email || '').trim().toLowerCase()
  );
  if (!account || account.password !== password) return fail('ایمیل یا رمز عبور نادرست است.', 401);
  const user =
    account.role === 'admin' ? data().adminProfile : data().customerProfile;
  const profile = user || {
    id: account.role === 'admin' ? 1 : 2,
    email: account.email,
    firstName: account.role === 'admin' ? 'مدیر' : 'کاربر',
    lastName: account.role === 'admin' ? 'اتو درایو' : 'نمایشی',
    role: account.role,
  };
  writeStore(KEYS.session, { user: { ...profile, role: account.role } });
  return { user: { ...profile, role: account.role } };
};

// --- cart & wishlist -------------------------------------------------------

const cartLines = () => readStore(KEYS.cart, []).filter((line) => productById(line.productId));

const cartPayload = () => ({
  items: cartLines().map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
    product: productById(line.productId),
  })),
});

const addToCart = ({ productId, quantity = 1 }) => {
  const id = Number(productId);
  if (!productById(id)) return fail('محصول یافت نشد.', 404);
  const lines = cartLines();
  const existing = lines.find((l) => l.productId === id);
  const next = existing
    ? lines.map((l) => (l.productId === id ? { ...l, quantity: Math.min(l.quantity + Number(quantity), 20) } : l))
    : [...lines, { productId: id, quantity: Math.min(Math.max(Number(quantity), 1), 20) }];
  writeStore(KEYS.cart, next);
  return cartPayload();
};

const setCartQuantity = (id, quantity) => {
  writeStore(
    KEYS.cart,
    cartLines().map((l) => (l.productId === Number(id) ? { ...l, quantity } : l))
  );
  return cartPayload();
};

const removeCartLine = (id) => {
  writeStore(KEYS.cart, cartLines().filter((l) => l.productId !== Number(id)));
  return cartPayload();
};

const clearCart = () => {
  writeStore(KEYS.cart, []);
  return cartPayload();
};

const wishlistIds = () => readStore(KEYS.wishlist, data().wishlist || []);
const wishlistProducts = () => wishlistIds().map(productById).filter(Boolean);

const toggleWishlist = (productId) => {
  const id = Number(productId);
  const ids = wishlistIds();
  const active = !ids.includes(id);
  writeStore(KEYS.wishlist, active ? [...ids, id] : ids.filter((x) => x !== id));
  return { active };
};

// --- orders ----------------------------------------------------------------

const withListExtras = (order) => ({
  ...order,
  itemCount: order.itemCount ?? order.items?.length ?? 0,
  firstImage: order.firstImage ?? order.items?.[0]?.image ?? null,
  firstItem: order.firstItem ?? order.items?.[0]?.name ?? null,
});

const localOrders = () => readStore(KEYS.orders, []);

const allCustomerOrders = () => [...localOrders(), ...(data().customerOrders || [])].map(withListExtras);

const findOrder = (id) => {
  const local = localOrders().find((o) => o.id === Number(id));
  if (local) return local;
  return data().customerOrderDetails?.[id] || null;
};

const shippingCostFor = (method, subtotal) => {
  const settings = data().settings || {};
  const free = Number(settings.free_shipping_threshold ?? 5000000);
  if (method === 'express') return Number(settings.express_shipping_cost ?? 120000);
  return subtotal >= free ? 0 : Number(settings.shipping_cost ?? 45000);
};

const couponDiscount = (code, subtotal) => {
  const coupon = (data().admin?.coupons || []).find(
    (c) => c.code === String(code || '').trim().toUpperCase() && c.is_active
  );
  if (!coupon) throw new Error('کد تخفیف معتبر نیست.');
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) throw new Error('این کد تخفیف منقضی شده است.');
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit)
    throw new Error('ظرفیت استفاده از این کد تکمیل شده است.');
  if (subtotal < Number(coupon.min_subtotal))
    throw new Error(
      `حداقل مبلغ سفارش برای این کد ${Number(coupon.min_subtotal).toLocaleString('fa-IR')} تومان است.`
    );
  let discount = coupon.type === 'percent' ? Math.round((subtotal * Number(coupon.value)) / 100) : Number(coupon.value);
  if (coupon.max_discount) discount = Math.min(discount, Number(coupon.max_discount));
  return {
    code: coupon.code,
    type: coupon.type,
    value: Number(coupon.value),
    discount: Math.min(discount, subtotal),
    label:
      coupon.type === 'percent'
        ? `${Number(coupon.value).toLocaleString('fa-IR')}٪ تخفیف`
        : `${Number(coupon.value).toLocaleString('fa-IR')} تومان تخفیف`,
  };
};

const createOrder = (payload) => {
  const lines = (payload.items || []).map((item) => {
    const product = productById(item.productId);
    return product
      ? {
          id: Number(`${product.id}${Date.now().toString().slice(-4)}`),
          productId: product.id,
          name: product.name,
          sku: product.sku,
          image: product.image,
          price: product.price,
          quantity: item.quantity,
        }
      : null;
  }).filter(Boolean);
  if (!lines.length) throw new Error('سبد خرید خالی است.');

  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const discount = payload.couponCode ? couponDiscount(payload.couponCode, subtotal).discount : 0;
  const shipping = shippingCostFor(payload.shippingMethod, subtotal);
  const now = new Date().toISOString();
  const order = {
    id: Date.now(),
    orderNumber: `AD-${String(Date.now()).slice(-6)}`,
    userId: currentUser()?.id ?? null,
    customer: {
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      email: payload.email,
      province: payload.province,
      city: payload.city,
      address: payload.address,
      postalCode: payload.postalCode,
      note: payload.note,
    },
    shippingMethod: payload.shippingMethod || 'standard',
    shippingCost: shipping,
    paymentMethod: payload.paymentMethod || 'online',
    paymentStatus: 'unpaid',
    subtotal,
    discount,
    total: Math.max(subtotal - discount + shipping, 0),
    couponCode: payload.couponCode || null,
    status: 'pending',
    trackingCode: null,
    createdAt: now,
    updatedAt: now,
    items: lines,
  };
  writeStore(KEYS.orders, [order, ...localOrders()]);
  return {
    order,
    payment: {
      gateway: null,
      status: 'unpaid',
      message: 'درگاه پرداخت در نسخه نمایشی متصل نیست؛ سفارش با وضعیت «پرداخت‌نشده» ثبت شد.',
    },
  };
};

const cancelOrder = (id) => {
  const order = localOrders().find((o) => o.id === Number(id));
  if (!order) throw new Error('در نسخه نمایشی فقط سفارش‌هایی که خودتان ثبت کرده‌اید قابل لغو هستند.');
  if (order.status !== 'pending') throw new Error('فقط سفارش‌های در انتظار پردازش قابل لغو هستند.');
  const next = { ...order, status: 'cancelled', updatedAt: new Date().toISOString() };
  writeStore(KEYS.orders, localOrders().map((o) => (o.id === order.id ? next : o)));
  return { order: next };
};

// --- addresses -------------------------------------------------------------

const addressList = () => readStore(KEYS.addresses, data().addresses || []);

const addAddress = (payload) => {
  const item = {
    id: Date.now(),
    user_id: currentUser()?.id ?? null,
    title: payload.title,
    recipient: payload.recipient,
    phone: payload.phone,
    province: payload.province,
    city: payload.city,
    address: payload.address,
    postal_code: payload.postalCode || null,
    is_default: Boolean(payload.isDefault),
  };
  writeStore(KEYS.addresses, [item, ...addressList()]);
  return { item };
};

// --- admin -----------------------------------------------------------------

const adminProducts = (params) => {
  const search = (params.get('search') || '').trim().toLowerCase();
  const category = params.get('category') || '';
  const items = (data().admin.products || []).filter((p) => {
    if (search && !`${p.name} ${p.sku}`.toLowerCase().includes(search)) return false;
    if (category && String(p.category?.id) !== String(category)) return false;
    return true;
  });
  return { items };
};

const adminOrders = (params) => {
  const status = params.get('status') || '';
  const search = (params.get('search') || '').trim().toLowerCase();
  const items = (data().admin.orders || []).filter((o) => {
    if (status && o.status !== status) return false;
    if (search && !`${o.orderNumber} ${o.phone} ${o.customerName}`.toLowerCase().includes(search)) return false;
    return true;
  });
  return { items };
};

// --- dispatcher ------------------------------------------------------------

const ROUTES = [
  ['GET', /^\/auth\/me$/, () => ({ user: currentUser() })],
  ['POST', /^\/auth\/login$/, (_m, body) => login(body)],
  ['POST', /^\/auth\/logout$/, () => {
    writeStore(KEYS.session, null);
    return { ok: true };
  }],
  ['PATCH', /^\/auth\/me$/, (_m, body) => {
    const user = currentUser();
    if (!user) return fail('ابتدا وارد شوید.', 401);
    const next = { ...user, ...body };
    writeStore(KEYS.session, { user: next });
    return { user: next };
  }],

  ['GET', /^\/products\/suggest$/, (_m, _b, params) => suggestProducts(params.get('q') || '')],
  ['GET', /^\/products\/([^/]+)$/, (m) => {
    const detail = data().productDetails?.[m[1]];
    return detail ? { ...detail } : fail('محصول یافت نشد.', 404);
  }],
  ['GET', /^\/products$/, (_m, _b, params) => listProducts(params)],

  ['GET', /^\/categories$/, () => ({ items: data().categories })],
  ['GET', /^\/brands$/, () => ({ items: data().brands })],
  ['GET', /^\/vehicles$/, () => ({ items: data().vehicles })],
  ['GET', /^\/banners$/, () => ({ items: data().banners })],
  ['GET', /^\/reviews$/, (_m, _b, params) => {
    const limit = Math.min(Math.max(Number(params.get('limit')) || 6, 1), 24);
    return { items: (data().reviews || []).slice(0, limit) };
  }],
  ['GET', /^\/settings$/, () => ({ settings: data().settings })],
  ['POST', /^\/products\/([^/]+)\/reviews$/, () => ({
    ok: true,
    message: 'نظر شما ثبت شد. (در نسخه نمایشی نظرات ذخیره نمی‌شوند)',
  })],

  ['GET', /^\/cart$/, () => cartPayload()],
  ['POST', /^\/cart$/, (_m, body) => addToCart(body)],
  ['POST', /^\/cart\/merge$/, (_m, body) => {
    (body?.items || []).forEach((item) => addToCart(item));
    return cartPayload();
  }],
  ['PATCH', /^\/cart\/([^/]+)$/, (m, body) => setCartQuantity(m[1], Math.min(Math.max(Number(body?.quantity) || 1, 1), 20))],
  ['DELETE', /^\/cart\/([^/]+)$/, (m) => removeCartLine(m[1])],
  ['DELETE', /^\/cart$/, () => clearCart()],

  ['GET', /^\/wishlist$/, () => ({ items: wishlistProducts() })],
  ['POST', /^\/wishlist$/, (_m, body) => toggleWishlist(body?.productId)],

  ['POST', /^\/coupons\/validate$/, (_m, body) => couponDiscount(body?.code, Number(body?.subtotal) || 0)],

  ['GET', /^\/orders$/, () => ({ items: allCustomerOrders() })],
  ['GET', /^\/orders\/([^/]+)$/, (m) => {
    const order = findOrder(m[1]);
    return order ? { order } : fail('سفارش یافت نشد.', 404);
  }],
  ['POST', /^\/orders$/, (_m, body) => createOrder(body)],
  ['POST', /^\/orders\/([^/]+)\/cancel$/, (m) => cancelOrder(m[1])],

  ['GET', /^\/addresses$/, () => ({ items: addressList() })],
  ['POST', /^\/addresses$/, (_m, body) => addAddress(body)],
  ['DELETE', /^\/addresses\/([^/]+)$/, (m) => {
    writeStore(KEYS.addresses, addressList().filter((a) => String(a.id) !== String(m[1])));
    return { ok: true };
  }],

  ['GET', /^\/admin\/stats$/, () => data().admin.stats],
  ['GET', /^\/admin\/products$/, (_m, _b, params) => adminProducts(params)],
  ['GET', /^\/admin\/orders$/, (_m, _b, params) => adminOrders(params)],
  ['GET', /^\/admin\/orders\/([^/]+)$/, (m) => {
    const order = data().admin.orderDetails?.[m[1]];
    return order ? { order } : fail('سفارش یافت نشد.', 404);
  }],
  ['GET', /^\/admin\/customers$/, () => ({ items: data().admin.customers })],
  ['GET', /^\/admin\/categories$/, () => ({ items: data().admin.categories })],
  ['GET', /^\/admin\/brands$/, () => ({ items: data().admin.brands })],
  ['GET', /^\/admin\/banners$/, () => ({ items: data().admin.banners })],
  ['GET', /^\/admin\/coupons$/, () => ({ items: data().admin.coupons })],
  ['GET', /^\/admin\/reviews$/, (_m, _b, params) => {
    const status = params.get('status') || 'all';
    const groups = data().admin.reviews || {};
    return { items: groups[status] || groups.all || [] };
  }],
  ['GET', /^\/admin\/newsletter$/, () => ({ items: data().admin.newsletter })],
  ['GET', /^\/admin\/messages$/, () => ({ items: data().admin.messages })],
  ['GET', /^\/admin\/settings$/, () => ({ settings: data().admin.settings })],
];

// Everything the demo cannot persist: newsletter/contact forms, sign-up, password
// reset, admin CRUD. They answer politely instead of hitting the network.
const WRITE_ENDPOINTS = [
  ['POST', /^\/newsletter$/, () => ({ ok: true, message: 'عضویت شما در خبرنامه ثبت شد. (نسخه نمایشی)' })],
  ['POST', /^\/messages$/, () => ({ ok: true, message: 'پیام شما ثبت شد. (نسخه نمایشی)' })],
  ['POST', /^\/auth\/register$/, () => {
    throw new Error('ثبت‌نام در نسخه نمایشی غیرفعال است. با حساب‌های نمونه وارد شوید.');
  }],
  ['POST', /^\/auth\/forgot-password$/, () => ({
    ok: true,
    message: 'در نسخه نمایشی ایمیل بازیابی ارسال نمی‌شود.',
    resetPath: null,
  })],
  ['POST', /^\/auth\/reset-password$/, () => {
    throw new Error('بازیابی رمز عبور در نسخه نمایشی غیرفعال است.');
  }],
  ['POST', /^\/auth\/change-password$/, () => {
    throw new Error('تغییر رمز عبور در نسخه نمایشی غیرفعال است.');
  }],
];

export function staticRequest(path, { method = 'GET', body } = {}) {
  const [rawPath, rawQuery = ''] = String(path).split('?');
  const params = new URLSearchParams(rawQuery);

  try {
    for (const [verb, pattern, handler] of [...ROUTES, ...WRITE_ENDPOINTS]) {
      if (verb !== method) continue;
      const match = rawPath.match(pattern);
      if (match) return Promise.resolve(handler(match, body, params));
    }
    if (rawPath.startsWith('/admin/') || ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      return fail(DEMO_READ_ONLY, 501);
    }
    return fail('در نسخه نمایشی این بخش در دسترس نیست.', 404);
  } catch (err) {
    return fail(err.message, err.status || 400);
  }
}
