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
        title="ARCOVA — Architecture & Construction"
        description="We build timeless spaces, built around you. Residential and commercial architecture, construction, interiors and project management from concept to completion."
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
