import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { getBrands, getCategories } from '../lib/catalog';
import Seo from '../components/Seo';
import Hero from '../components/Hero';
import TrustBar from '../components/TrustBar';
import CategoryCarousel from '../components/CategoryCarousel';
import ProductRow from '../components/ProductRow';
import PromoBanners from '../components/PromoBanners';
import BrandsStrip from '../components/BrandsStrip';
import WhyUs from '../components/WhyUs';
import ReviewsSection from '../components/ReviewsSection';
import QuickView from '../components/QuickView';

export default function Home() {
  const [best, setBest] = useState([]);
  const [newest, setNewest] = useState([]);
  const [discounted, setDiscounted] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quick, setQuick] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get('/products?featured=1&limit=6&sort=popular'),
      api.get('/products?sort=newest&limit=4'),
      api.get('/products?discounted=1&limit=4'),
      getCategories(),
      getBrands(),
      api.get('/banners'),
    ])
      .then(([bestData, newestData, discountedData, catData, brandData, bannerData]) => {
        if (cancelled) return;
        setBest(bestData.items);
        setNewest(newestData.items);
        setDiscounted(discountedData.items);
        setCategories(catData);
        setBrands(brandData);
        setBanners(bannerData.items);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Seo
        description="اتو درایو؛ فروشگاه اینترنتی قطعات یدکی و لوازم خودرو با ضمانت اصالت کالا، ارسال سریع به سراسر کشور و بازگشت کالا تا ۳۰ روز."
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: 'اتو درایو',
          image: '/images/hero.jpg',
          description: 'فروشگاه تخصصی قطعات یدکی و لوازم خودرو',
          address: { '@type': 'PostalAddress', addressCountry: 'IR', addressLocality: 'تهران' },
        }}
      />

      <Hero />
      <TrustBar />
      <CategoryCarousel categories={categories} />
      <ProductRow
        title="پرفروش‌ترین‌ها"
        subtitle="محصولاتی که بیشترین رضایت مشتریان را داشته‌اند"
        products={best}
        loading={loading}
        viewAllTo="/shop?sort=popular"
        quickView={setQuick}
      />
      <PromoBanners banners={banners} />
      <BrandsStrip brands={brands} />
      <ProductRow
        title="جدیدترین محصولات"
        subtitle="تازه‌ترین قطعات اضافه‌شده به فروشگاه"
        products={newest}
        loading={loading}
        viewAllTo="/shop?sort=newest"
        quickView={setQuick}
        columns={4}
      />
      <ProductRow
        title="محصولات تخفیف‌دار"
        subtitle="پیشنهادهای ویژه با قیمت‌های محدود"
        products={discounted}
        loading={loading}
        viewAllTo="/shop?discounted=1"
        quickView={setQuick}
        columns={4}
      />
      <WhyUs />
      <ReviewsSection />
      {quick && <QuickView product={quick} onClose={() => setQuick(null)} />}
    </>
  );
}
