import ProjectsHero from "../components/Projects/ProjectsHero";
import ProjectsGrid from "../components/Projects/ProjectsGrid";

export default function Projects() {
  return (
    <div className="relative w-full overflow-hidden">
      <ProjectsHero />
      <ProjectsGrid />
    </div>
  );
}