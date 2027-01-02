import HoverArrow from "../HoverArrow";
import { motion } from "motion/react";
import { CirclePlay, CodeXml, Megaphone, Palette } from "lucide-react";
import { Link } from "react-router-dom";
import { refreshServices, servicePath, useGetServicesQuery } from "../../services/baseApi";
import "./Hero.css";

const stats = [
  { value: "End-to-End", label: "Digital Solutions" },
  { value: "Design-Led", label: "Approach" },
  { value: "Technology", label: "Focused" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
    },
  },
};

const textVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    filter: "blur(8px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const disciplines = [
  { category: "web-development", label: "Development", icon: CodeXml },
  { category: "graphic-design", label: "Design", icon: Palette },
  { category: "video-editing", label: "Video", icon: CirclePlay },
  { category: "digital-marketing", label: "Marketing", icon: Megaphone },
] as const;

function StudioVisual() {
  const { data = [] } = useGetServicesQuery(undefined, refreshServices);
  return (
    <div className="hero__visual">
      <div className="hero__visual-glow" />
      <div className="hero-studio" role="group" aria-label="Explore our services">
        <svg className="hero-studio__paths" viewBox="0 0 600 400" fill="none" aria-hidden="true">
          <defs>
            <path id="hero-paths" d="M300 245 C110 245 225 87 87 87 M300 245 C490 245 375 87 513 87 M300 245 C165 245 215 321 95 321 M300 245 C435 245 385 321 505 321" />
            <path id="hero-glint" d="M0 -9 Q1 -1 8 0 Q1 1 0 9 Q-1 1 -8 0 Q-1 -1 0 -9" />
            <radialGradient id="hero-pearl" cx="35%" cy="25%" r="75%">
              <stop stopColor="#fff" />
              <stop offset=".42" stopColor="#9dd9ff" />
              <stop offset="1" stopColor="#315efb" />
            </radialGradient>
          </defs>
          <g className="hero-studio__particles" fill="url(#hero-pearl)">
            <circle cx="65" cy="180" r="5" />
            <circle cx="416" cy="57" r="4" />
            <circle cx="458" cy="277" r="5" />
            <circle cx="218" cy="348" r="3.5" />
            <use href="#hero-glint" x="184" y="104" fill="#4978ff" />
            <use href="#hero-glint" x="538" y="203" fill="#fff" />
          </g>
          <g className="hero-studio__particles" fill="#679aff">
            <circle cx="166" cy="260" r="3.5" />
            <circle cx="486" cy="151" r="2.5" />
            <circle cx="246" cy="34" r="2.5" />
            <circle cx="562" cy="246" r="3" />
            <use href="#hero-glint" x="438" y="154" fill="#fff" />
            <use href="#hero-glint" x="362" y="351" />
          </g>
          <g className="hero-studio__particles" fill="url(#hero-pearl)">
            <circle cx="112" cy="229" r="3" />
            <circle cx="181" cy="55" r="3" />
            <circle cx="387" cy="326" r="2.5" />
            <circle cx="508" cy="231" r="4" />
            <use href="#hero-glint" x="135" y="165" fill="#fff" />
            <use href="#hero-glint" x="382" y="72" fill="#4978ff" />
          </g>
          <ellipse cx="300" cy="206" rx="254" ry="138" transform="rotate(-16 300 206)" stroke="#769ffc" strokeOpacity=".24" />
          <ellipse cx="300" cy="206" rx="254" ry="138" transform="rotate(16 300 206)" stroke="#769ffc" strokeOpacity=".24" />
          <use href="#hero-paths" stroke="#92b4ff" strokeWidth="2" />
          <use className="hero-studio__signal" href="#hero-paths" stroke="#315efb" strokeWidth="3" strokeLinecap="round" strokeDasharray="15 330" />
        </svg>
        <div className="hero-studio__base" aria-hidden="true">
          <span /><span /><span />
        </div>
        <div className="hero-studio__brand" aria-hidden="true">
          <img className="hero-studio__logo" src="/nexcraft.png" alt="" draggable={false} />
          <span className="hero-studio__monogram">N<span>C</span></span>
        </div>
        {disciplines.map(({ category, label, icon: Icon }) => {
          const service = data.find(item => item.category === category);
          return service && (
            <Link key={category} className={"hero-studio__link hero-studio__link--" + category}
              to={servicePath(service)} aria-label={service.title}>
              <Icon aria-hidden="true" strokeWidth={1.8} />
              {label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero__container">
        {/* LEFT CONTENT */}
        <motion.div
          className="hero__content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="hero__eyebrow" variants={textVariants}>
            Digital Product Studio
          </motion.div>

          <motion.h1 className="hero__title" variants={textVariants}>
            We Build Digital
            <br />
            Experiences That
            <br />
            <span>Drive Growth.</span>
          </motion.h1>

          <motion.p className="hero__description" variants={textVariants}>
            Strategy, design, and technology come together to create impactful
            digital products, brands, and experiences.
          </motion.p>

          <motion.div className="hero__actions" variants={textVariants}>
            <motion.a
              href="/portfolio"
              className="hero__button hero__button--primary"
              whileHover={{
                y: -4,
                scale: 1.035,
              }}
              whileTap={{ scale: 0.97 }}
            >
              Explore Our Work <span><HoverArrow /></span>
            </motion.a>

            <motion.a
              href="/services"
              className="hero__button hero__button--secondary"
              whileHover={{
                y: -4,
                scale: 1.035,
              }}
              whileTap={{ scale: 0.97 }}
            >
              Our Services
            </motion.a>
          </motion.div>

          {/* STATS */}
          <motion.div className="hero__stats" variants={textVariants}>
            {stats.map((stat, index) => (
              <motion.div
                className="hero__stat"
                key={stat.label}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.85 + index * 0.15,
                  ease: "easeOut",
                }}
              >
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <StudioVisual />
      </div>
    </section>
  );
}
