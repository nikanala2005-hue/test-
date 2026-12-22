import Hero from '../components/home/Hero.jsx';
import ServiceBar from '../components/home/ServiceBar.jsx';
import CategoryGrid from '../components/home/CategoryGrid.jsx';
import BestSellers from '../components/home/BestSellers.jsx';
import PromoBanners from '../components/home/PromoBanners.jsx';
import Newsletter from '../components/home/Newsletter.jsx';
import { useDocumentTitle, useReveal } from '../hooks/useReveal.js';

export default function Home() {
  useDocumentTitle('کتانی‌های ممتاز');
  const ref = useReveal([]);

  return (
    <div ref={ref}>
      <Hero />
      <ServiceBar />
      <CategoryGrid />
      <BestSellers />
      <PromoBanners />
      <Newsletter />
    </div>
  );
}
