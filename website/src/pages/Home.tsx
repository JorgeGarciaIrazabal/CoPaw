import type { SiteConfig } from "../config";
import { Nav } from "../components/Nav";
import { Hero } from "../components/Hero";
import { Features } from "../components/Features";
import { UseCases } from "../components/UseCases";
import { Testimonials } from "../components/Testimonials";
import { QuickStart } from "../components/QuickStart";
import { BrandStory } from "../components/BrandStory";
import { Footer } from "../components/Footer";

interface HomeProps {
  config: SiteConfig;
}

export function Home({ config }: HomeProps) {
  return (
    <>
      <Nav
        projectName={config.projectName}
        docsPath={config.docsPath}
        repoUrl={config.repoUrl}
      />
      <main>
        <Hero
          projectName={config.projectName}
          tagline={config.projectTaglineEn}
          docsPath={config.docsPath}
        />
        <Features delay={0.35} />
        <UseCases delay={0.4} />
        {config.showTestimonials !== false && (
          <Testimonials delay={0.5} />
        )}
        <QuickStart config={config} delay={0.8} />
        <BrandStory delay={0.9} />
      </main>
      <Footer />
    </>
  );
}
