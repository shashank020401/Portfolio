import InternshipHero from "../components/Internships/InternshipHero";

import InternshipExperience from "../components/Internships/InternshipExperience";

export default function Internship() {
  return (
    <div className="relative w-full overflow-hidden">
      <InternshipHero />
      <InternshipExperience />
    </div>
  );
}