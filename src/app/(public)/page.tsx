import { redirect } from 'next/navigation';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { Hero } from '@/features/marketing/components/hero';
import {
  FeatureSection,
  StepsSection,
  SupportSection,
} from '@/features/marketing/components/sections';

export default function HomePage() {
  if (!features.publicSite) redirect(routes.dashboard);
  return (
    <>
      <Hero />
      <FeatureSection />
      <StepsSection />
      <SupportSection />
    </>
  );
}
