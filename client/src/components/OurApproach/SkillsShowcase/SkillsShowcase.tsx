import {
  useEffect,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

import digitalMarketing from "../../../assets/skills/nexcraft-digital-marketing.webp";
import graphicDesign from "../../../assets/skills/nexcraft-graphic-design.webp";
import videoEditing from "../../../assets/skills/nexcraft-video-editing.webp";
import webDevelopment from "../../../assets/skills/nexcraft-web-development.webp";

import "./SkillsShowcase.css";

const scenes = [
  {
    title: "Web Development",
    image: webDevelopment,
    number: "01",
    type: "web",
  },
  {
    title: "Digital Marketing",
    image: digitalMarketing,
    number: "02",
    type: "marketing",
  },
  {
    title: "Video Editing",
    image: videoEditing,
    number: "03",
    type: "video",
  },
  {
    title: "Graphic Designing",
    image: graphicDesign,
    number: "04",
    type: "design",
  },
];

function WebAnimation() {
  return (
    <svg className="skill-art skill-art--web" viewBox="0 0 500 350" fill="none">
      <g className="art-float art-float--one">
        <rect
          x="40"
          y="35"
          width="180"
          height="105"
          rx="10"
          fill="#092B60"
          fillOpacity=".88"
          stroke="#65C9FF"
          strokeOpacity=".7"
        />
        <path d="M40 60H220" stroke="#65C9FF" strokeOpacity=".5" />
        <circle cx="55" cy="48" r="3" fill="#55D7FF" />
        <circle cx="67" cy="48" r="3" fill="#55D7FF" fillOpacity=".6" />
        <path
          d="M60 83L78 98L60 113M90 113H132"
          stroke="#64D8FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="150" y="80" width="45" height="5" rx="2" fill="#65C9FF" />
        <rect
          x="150"
          y="94"
          width="32"
          height="5"
          rx="2"
          fill="#65C9FF"
          fillOpacity=".5"
        />
      </g>

      <g className="art-float art-float--two">
        <rect
          x="270"
          y="90"
          width="170"
          height="115"
          rx="12"
          fill="#0B326A"
          fillOpacity=".9"
          stroke="#5BCBFF"
          strokeOpacity=".75"
        />
        <rect
          x="286"
          y="107"
          width="138"
          height="9"
          rx="4"
          fill="#5BCBFF"
          fillOpacity=".65"
        />
        <rect x="286" y="128" width="60" height="57" rx="5" fill="#1A5594" />
        <path
          d="M300 160L313 145L326 156L340 137"
          stroke="#73E4FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="357"
          y="130"
          width="55"
          height="7"
          rx="3"
          fill="#8CDFFF"
          fillOpacity=".8"
        />
        <rect
          x="357"
          y="145"
          width="42"
          height="6"
          rx="3"
          fill="#8CDFFF"
          fillOpacity=".45"
        />
        <rect
          x="357"
          y="160"
          width="50"
          height="6"
          rx="3"
          fill="#8CDFFF"
          fillOpacity=".3"
        />
      </g>

      <g className="art-cursor">
        <path
          d="M230 210L230 253L241 243L251 263L260 259L250 239L267 237Z"
          fill="white"
          stroke="#4CCBFF"
          strokeWidth="2"
        />
      </g>

      <path
        className="art-pulse"
        d="M30 290C115 235 160 320 240 260S370 235 465 280"
        stroke="#5BD6FF"
        strokeWidth="2"
        strokeDasharray="7 8"
      />
    </svg>
  );
}

function MarketingAnimation() {
  return (
    <svg
      className="skill-art skill-art--marketing"
      viewBox="0 0 500 350"
      fill="none"
    >
      <g className="art-float art-float--one">
        <rect
          x="55"
          y="45"
          width="180"
          height="130"
          rx="12"
          fill="#092B60"
          fillOpacity=".9"
          stroke="#62D5FF"
          strokeOpacity=".7"
        />
        <text x="75" y="70" fill="#C8E9FF" fontSize="11">
          CAMPAIGN GROWTH
        </text>
        <path
          d="M75 145L108 125L137 133L166 95L208 78"
          stroke="#56E2FF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M75 145L108 125L137 133L166 95L208 78V155H75Z"
          fill="#42C8FF"
          fillOpacity=".12"
        />
        <circle cx="208" cy="78" r="5" fill="#8CFAFF" />
      </g>

      <g className="art-float art-float--two">
        <rect
          x="275"
          y="65"
          width="165"
          height="150"
          rx="12"
          fill="#0B326A"
          fillOpacity=".9"
          stroke="#62D5FF"
          strokeOpacity=".7"
        />
        <text x="294" y="90" fill="#C8E9FF" fontSize="11">
          PERFORMANCE
        </text>
        <rect
          className="art-bar art-bar--one"
          x="298"
          y="155"
          width="19"
          height="38"
          rx="4"
          fill="#3CBFFF"
        />
        <rect
          className="art-bar art-bar--two"
          x="329"
          y="135"
          width="19"
          height="58"
          rx="4"
          fill="#52D8FF"
        />
        <rect
          className="art-bar art-bar--three"
          x="360"
          y="112"
          width="19"
          height="81"
          rx="4"
          fill="#66E6FF"
        />
        <rect
          className="art-bar art-bar--four"
          x="391"
          y="98"
          width="19"
          height="95"
          rx="4"
          fill="#8BEAFF"
        />
      </g>

      <g className="art-float art-float--three">
        <rect
          x="145"
          y="235"
          width="210"
          height="55"
          rx="10"
          fill="#123B78"
          stroke="#6CDFFF"
          strokeOpacity=".7"
        />
        <circle cx="170" cy="262" r="9" fill="#51DBFF" />
        <rect x="190" y="253" width="90" height="6" rx="3" fill="#C4EEFF" />
        <rect
          x="190"
          y="266"
          width="62"
          height="5"
          rx="3"
          fill="#70D7FF"
          fillOpacity=".6"
        />
        <path
          d="M315 270L328 257L340 262"
          stroke="#7CF0FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function VideoAnimation() {
  return (
    <svg
      className="skill-art skill-art--video"
      viewBox="0 0 500 350"
      fill="none"
    >
      <g className="art-float art-float--one">
        <rect
          x="65"
          y="45"
          width="260"
          height="155"
          rx="12"
          fill="#092B60"
          fillOpacity=".9"
          stroke="#65CFFF"
          strokeOpacity=".7"
        />
        <rect x="80" y="60" width="230" height="125" rx="7" fill="#15447C" />
        <path
          d="M80 150L130 105L180 145L230 90L310 145V185H80Z"
          fill="#317DB8"
          fillOpacity=".65"
        />
        <circle cx="205" cy="105" r="20" fill="#6CDFFF" fillOpacity=".55" />
        <path d="M195 94L195 116L215 105Z" fill="white" />
      </g>

      <g className="art-float art-float--two">
        <rect
          x="65"
          y="220"
          width="370"
          height="90"
          rx="10"
          fill="#082650"
          stroke="#55CAFF"
          strokeOpacity=".7"
        />
        <rect x="82" y="238" width="80" height="24" rx="4" fill="#1766A5" />
        <rect x="169" y="238" width="95" height="24" rx="4" fill="#258CC0" />
        <rect x="271" y="238" width="70" height="24" rx="4" fill="#1766A5" />
        <rect x="348" y="238" width="70" height="24" rx="4" fill="#258CC0" />
        <rect x="82" y="270" width="115" height="20" rx="4" fill="#1D76B4" />
        <rect x="204" y="270" width="75" height="20" rx="4" fill="#2C9DCC" />
        <rect x="286" y="270" width="132" height="20" rx="4" fill="#1D76B4" />
        <path
          className="art-playhead"
          d="M185 215V300"
          stroke="#9BFAFF"
          strokeWidth="2"
        />
        <path d="M179 215L191 215L185 225Z" fill="#9BFAFF" />
      </g>
    </svg>
  );
}

function DesignAnimation() {
  return (
    <svg
      className="skill-art skill-art--design"
      viewBox="0 0 500 350"
      fill="none"
    >
      <g className="art-float art-float--one">
        <rect
          x="50"
          y="55"
          width="180"
          height="145"
          rx="12"
          fill="#092B60"
          fillOpacity=".9"
          stroke="#66D5FF"
          strokeOpacity=".7"
        />
        <text x="70" y="83" fill="#D8F2FF" fontSize="12">
          TYPOGRAPHY
        </text>
        <text x="70" y="145" fill="#8DE5FF" fontSize="53" fontWeight="bold">
          Aa
        </text>
        <rect
          x="72"
          y="160"
          width="120"
          height="5"
          rx="2"
          fill="#65CFFF"
          fillOpacity=".65"
        />
        <rect
          x="72"
          y="174"
          width="90"
          height="5"
          rx="2"
          fill="#65CFFF"
          fillOpacity=".35"
        />
      </g>

      <g className="art-float art-float--two">
        <circle
          cx="340"
          cy="120"
          r="68"
          stroke="#50CFFF"
          strokeWidth="23"
          strokeDasharray="72 20 72 20 72 20 72 20"
        />
        <circle
          cx="340"
          cy="120"
          r="35"
          fill="#153D79"
          stroke="#9AE9FF"
          strokeOpacity=".6"
        />
        <circle cx="340" cy="120" r="8" fill="#8CEBFF" />
      </g>

      <g className="art-float art-float--three">
        <rect
          x="245"
          y="225"
          width="185"
          height="65"
          rx="10"
          fill="#10366F"
          stroke="#64D5FF"
          strokeOpacity=".7"
        />
        <rect x="260" y="239" width="30" height="35" rx="5" fill="#29BFFF" />
        <rect x="298" y="239" width="30" height="35" rx="5" fill="#48D7D1" />
        <rect x="336" y="239" width="30" height="35" rx="5" fill="#B28CFF" />
        <rect x="374" y="239" width="30" height="35" rx="5" fill="#FF8FC8" />
      </g>
    </svg>
  );
}

function SkillsShowcase() {
  const [activeScene, setActiveScene] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = window.setInterval(() => {
      setActiveScene((current) => (current + 1) % scenes.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setTilt({
      x: (0.5 - y) * 3,
      y: (x - 0.5) * 4,
    });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const sceneStyle = {
    "--tilt-x": `${tilt.x}deg`,
    "--tilt-y": `${tilt.y}deg`,
  } as CSSProperties;

  return (
    <div
      className="skills-showcase"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      aria-label="NexCraft expertise showcase"
    >
      <div className="skills-showcase__depth" style={sceneStyle}>
        {scenes.map((scene, index) => (
          <div
            key={scene.number}
            className={`skills-showcase__scene ${
              activeScene === index ? "is-active" : ""
            }`}
            aria-hidden={activeScene !== index}
          >
            <img
              className="skills-showcase__image"
              src={scene.image}
              alt={scene.title}
              draggable={false}
              loading="eager"
            />

            {scene.type === "web" && <WebAnimation />}
            {scene.type === "marketing" && <MarketingAnimation />}
            {scene.type === "video" && <VideoAnimation />}
            {scene.type === "design" && <DesignAnimation />}
          </div>
        ))}

        <div className="skills-showcase__lighting" />
        <div className="skills-showcase__shine" />
      </div>
    </div>
  );
}

export default SkillsShowcase;
