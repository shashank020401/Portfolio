import AboutHero from "../components/About/AboutHero";
import Certifications from "../components/About/Certifications";
import Education from "../components/About/Education";
import PersonalProfile from "../components/About/PersonalProfile";

const About = () => {
  return (
    <div className="relative w-full overflow-hidden">
      <AboutHero />
      <PersonalProfile />
      <Education />
      <Certifications />
    </div>
  );
};

export default About;
