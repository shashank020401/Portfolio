import SkillsHero from "../components/Skills/SkillsHero";
import TechnicalSkills from "../components/Skills/TechnicalSkills";
import ToolsAndPlatforms from "../components/Skills/ToolsAndPlatforms";

export default function Skills() {
  return (
    <div className="relative w-full overflow-hidden">
      <SkillsHero />
      <TechnicalSkills />
      <ToolsAndPlatforms />
    </div>
  );
}
