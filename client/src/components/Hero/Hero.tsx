import HoverArrow from "../HoverArrow";
import { motion } from "motion/react";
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

        {/* RIGHT VISUAL */}
        <motion.div
          className="hero__visual"
          initial={{ opacity: 0, scale: 0.88, x: 35 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{
            duration: 1.2,
            delay: 0.25,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <motion.div
            className="hero__visual-glow"
            animate={{
              scale: [1, 1.12, 1],
              opacity: [0.65, 1, 0.65],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <motion.img
            className="hero__artwork"
            src="/images/nexcraft-hero-artwork.webp"
            alt="Glossy blue and white interlocking 3D ribbon sculpture"
            draggable={false}
            animate={{
              y: [0, -13, 0, 9, 0],
              rotate: [0, 1.2, 0, -1.2, 0],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* CREATIVE IDEAS CARD */}
          <motion.div
            className="hero__floating-card hero__floating-card--top"
            initial={{ opacity: 0, x: -25, y: 10 }}
            animate={{
              opacity: 1,
              x: 0,
              y: [0, -8, 0],
            }}
            transition={{
              opacity: { duration: 0.7, delay: 0.8 },
              x: { duration: 0.7, delay: 0.8 },
              y: {
                duration: 4.5,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
          >
            <span className="hero__creative-icon">✦</span>
            Creative Ideas
          </motion.div>

          {/* DIGITAL INNOVATION CARD */}
          <motion.div
            className="hero__floating-card hero__floating-card--bottom"
            initial={{ opacity: 0, x: 25 }}
            animate={{
              opacity: 1,
              x: 0,
              y: [0, 8, 0],
            }}
            transition={{
              opacity: { duration: 0.7, delay: 1 },
              x: { duration: 0.7, delay: 1 },
              y: {
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
          >
            <span className="hero__status-dot" />
            Digital Innovation
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
