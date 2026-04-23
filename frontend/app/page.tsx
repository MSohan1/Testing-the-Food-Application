import { Hero } from '@/components/sections/Hero';
import { ProblemVsSolution } from '@/components/sections/ProblemVsSolution';
import { FeaturedCategories } from '@/components/sections/FeaturedCategories';
import { RealVsPropComparison } from '@/components/sections/RealVsPropComparison';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { RealShootsGallery } from '@/components/sections/RealShootsGallery';
import { KitBuilder } from '@/components/sections/KitBuilder';
import { Testimonials } from '@/components/sections/Testimonials';
import { CTABanner } from '@/components/sections/CTABanner';

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProblemVsSolution />
      <FeaturedCategories />
      <RealVsPropComparison />
      <FeaturedProducts />
      <RealShootsGallery />
      <KitBuilder />
      <Testimonials />
      <CTABanner />
    </>
  );
}
