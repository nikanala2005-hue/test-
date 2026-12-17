import PageMeta from '../components/PageMeta'
import CinematicHero from '../components/home/CinematicHero'
import StatsBar from '../components/StatsBar'
import FeaturedProjects from '../components/home/FeaturedProjects'
import ServicesSection from '../components/home/ServicesSection'
import ProcessSection from '../components/home/ProcessSection'
import InsightsSection from '../components/home/InsightsSection'
import { getStats } from '../lib/store'

export default function Home() {
  return (
    <>
      <PageMeta
        title="ARCOVA — معماری و ساخت‌وساز"
        description="ما فضاهایی ماندگار می‌سازیم؛ متناسب با رؤیای شما. معماری، ساخت، طراحی داخلی و مدیریت پروژه از ایده تا اجرا."
      />
      <CinematicHero />
      <StatsBar stats={getStats()} />
      <FeaturedProjects />
      <ServicesSection />
      <ProcessSection />
      <InsightsSection />
    </>
  )
}
