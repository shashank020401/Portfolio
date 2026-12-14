import CTA from "../components/CTA";
import DeveloperDNA from "../components/DeveloperDNA";
import FeaturedProjects from "../components/FeaturedProjects";
import Hero from "../components/Hero";
import TechMarquee from "../components/TechMarquee";

const Home = () => {
  return (
    <>
      <Hero />
      <TechMarquee />
      <DeveloperDNA />
      <FeaturedProjects />
      <CTA />
    </>
  );
};

export default Home;
