import HoverArrow from "../components/HoverArrow";
import { useState, type FormEvent } from "react";
import { refreshContent, useGetServicesQuery, useSubmitContactMutation } from "../services/baseApi";
import {
  CheckCircle2,
  Mail,
  ShieldCheck,
  Phone,
  MessageCircle,
  Sparkles,
  Headphones,
  BriefcaseBusiness,
  Globe2,
  Send,
  Clock3,
} from "lucide-react";

import "./Contact.css";

const contactOptions = [
  {
    icon: Mail,
    title: "Email Us",
    description: "Have a project in mind? Write to our team.",
    value: "Email enquiries",
    detail: "Project discussions and general enquiries",
  },
  {
    icon: Phone,
    title: "Talk to Our Team",
    description: "Let's discuss your ideas and requirements.",
    value: "Direct conversation",
    detail: "Discuss your project requirements",
  },
  {
    icon: MessageCircle,
    title: "Project Enquiries",
    description: "Tell us what you're planning to build.",
    value: "Start a conversation",
    detail: "Share your goals and expectations",
  },
];

const workSteps = [
  {
    number: "01",
    title: "Share Your Idea",
    description: "Tell us about your business, goals and project requirements.",
  },
  {
    number: "02",
    title: "Let's Connect",
    description:
      "We'll understand your expectations and discuss the right direction.",
  },
  {
    number: "03",
    title: "Plan the Project",
    description: "Together, we'll define the scope and next steps.",
  },
];

export default function Contact() {
  const { data: services = [], isError, isLoading } = useGetServicesQuery(undefined, refreshContent);
  const [submit, { isLoading: sending }] = useSubmitContactMutation();
  const [notice, setNotice] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const field = (name: string) => String(fields.get(name) || "").trim();
    const service = field("service") === "other" ? "" : field("service");
    const privacyConsent = !!service && window.confirm(
      "Do you consent to NexCraft storing your project details and contacting you about this enquiry? See /privacy for the privacy policy."
    );
    if (service && !privacyConsent) return;
    setNotice("");
    try {
      const result = await submit({
        name: field("name"), email: field("email"), phone: field("phone").replace(/[ ()-]/g, ""),
        company: field("company"), service, message: field("message"), privacyConsent,
      }).unwrap();
      form.reset();
      setNotice(result.message);
    } catch (error) {
      setNotice((error as { data?: { message?: string } }).data?.message || "Unable to submit. Please try again.");
    }
  }
  return (
    <main className="contact-page">
      <div className="contact-container">
        {/* HERO */}
        <section className="contact-hero">
          <div className="contact-hero-content">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-line" />
              GET IN TOUCH
            </span>

            <h1>
              Let's Build
              <span> Something Great.</span>
            </h1>

            <p>
              Every great digital experience starts with a conversation. Tell us
              what you have in mind, and let's explore what's possible together.
            </p>

            <div className="contact-hero-actions">
              <a href="#contact-form" className="contact-primary-button">
                Start a Conversation
                <HoverArrow size={17} />
              </a>

              <a href="#contact-options" className="contact-secondary-button">
                Explore Contact Options
                <HoverArrow size={17} />
              </a>
            </div>

            <div className="contact-hero-highlights">
              <span>
                <CheckCircle2 size={16} />
                Collaborative Approach
              </span>

              <span>
                <Sparkles size={16} />
                Thoughtful Solutions
              </span>
            </div>
          </div>

          <div className="contact-hero-visual">
            <div className="contact-visual-glow" />
            <div className="contact-visual-orbit contact-orbit-one" />
            <div className="contact-visual-orbit contact-orbit-two" />

            <div className="contact-floating-icon contact-float-mail">
              <Mail size={25} />
            </div>

            <div className="contact-floating-icon contact-float-message">
              <MessageCircle size={25} />
            </div>

            <div className="contact-floating-icon contact-float-spark">
              <Sparkles size={25} />
            </div>

            <div className="contact-visual-card">
              <div className="contact-visual-card-header">
                <div className="contact-visual-status">
                  <span />
                  Let's Connect
                </div>

                <HoverArrow size={19} />
              </div>

              <div className="contact-visual-card-content">
                <div className="contact-visual-icon">
                  <MessageCircle size={30} />
                </div>

                <h3>Your Next Big Idea Starts Here.</h3>

                <p>
                  Let's turn your vision into a meaningful digital experience.
                </p>

                <div className="contact-visual-card-footer">
                  <span>IDEA</span>
                  <HoverArrow size={17} />
                  <span>STRATEGY</span>
                  <HoverArrow size={17} />
                  <span>BUILD</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT INTRO */}
        <section className="contact-intro" id="contact-options">
          <div className="contact-intro-heading">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-line" />
              CONNECT WITH US
            </span>

            <h2>
              We're Here to
              <span> Help You Move Forward.</span>
            </h2>
          </div>

          <p>
            Whether you're starting something new or looking to improve an
            existing digital experience, we'd love to hear from you.
          </p>
        </section>

        {/* CONTACT OPTIONS */}
        <section className="contact-options-grid">
          {contactOptions.map((option) => {
            const Icon = option.icon;

            return (
              <article className="contact-option-card" key={option.title}>
                <div className="contact-option-top">
                  <div className="contact-option-icon">
                    <Icon size={25} />
                  </div>

                  <span className="contact-option-arrow">
                    <HoverArrow size={19} />
                  </span>
                </div>

                <h3>{option.title}</h3>
                <p>{option.description}</p>

                <div className="contact-option-details">
                  <strong>{option.value}</strong>
                  <span>{option.detail}</span>
                </div>
              </article>
            );
          })}
        </section>

        {/* CONTACT FORM */}
        <section className="contact-form-section" id="contact-form">
          <div className="contact-form-intro">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-line" />
              START A PROJECT
            </span>

            <h2>
              Tell Us About
              <span> Your Project.</span>
            </h2>

            <p>
              Have an idea or a challenge in mind? Share a few details so we can
              understand what you're looking to create.
            </p>

            <div className="contact-form-note">
              <div className="contact-form-note-icon">
                <Headphones size={23} />
              </div>

              <div>
                <strong>Let's make it happen.</strong>
                <span>
                  A clear conversation is the first step towards a great
                  project.
                </span>
              </div>
            </div>

            <div className="contact-form-decoration">
              <div>
                <BriefcaseBusiness size={19} />
              </div>

              <div>
                <Globe2 size={19} />
              </div>

              <div>
                <Sparkles size={19} />
              </div>
            </div>
          </div>

          <div className="contact-form-card">
            <div className="contact-form-card-heading">
              <div>
                <h3>Project Enquiry</h3>
                <p>Fill in the details below to get started.</p>
              </div>

              <div className="contact-form-heading-icon">
                <Send size={22} />
              </div>
            </div>

            <form
              className="contact-form"
              onSubmit={send}
            >
              <div className="contact-form-row">
                <label>
                  Full Name
                  <input
                    type="text"
                    name="name" required
                    placeholder="Enter your full name"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    name="email" required
                    placeholder="Enter your email"
                  />
                </label>
              </div>

              <div className="contact-form-row">
                <label>
                  Phone Number
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                  />
                </label>

                <label>
                  Company / Business
                  <input
                    type="text"
                    name="company"
                    placeholder="Your company name"
                  />
                </label>
              </div>

              <label>
                What service are you interested in?
                <select name="service" defaultValue="">
                  <option value="" disabled>{isLoading ? "Loading services..." : isError ? "Services unavailable" : "Select a service"}</option>
                  {services.map((item) => (
                    <option value={item._id} key={item._id}>{item.title}</option>
                  ))}
                  <option value="other">Other</option>
                </select>
              </label>

              <label>
                Tell Us About Your Project
                <textarea
                  name="message" required maxLength={2000}
                  rows={5}
                  placeholder="Share your idea, goals and project requirements..."
                />
              </label>

              <div className="contact-form-bottom">
                <span role="status">
                  <ShieldCheck size={16} />
                  {notice || "Your project details are treated with care."}
                </span>

                <button type="submit" disabled={sending} className="contact-submit-button">
                  {sending ? "Sending..." : "Send Enquiry"}
                  <HoverArrow size={18} />
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* HOW WE CONNECT */}
        <section className="contact-process-section">
          <div className="contact-process-heading">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-line" />
              WHAT HAPPENS NEXT
            </span>

            <h2>
              A Simple Start.
              <span> A Clear Direction.</span>
            </h2>

            <p>
              We keep the initial conversation simple and focused on
              understanding your vision.
            </p>
          </div>

          <div className="contact-process-grid">
            {workSteps.map((step) => (
              <article className="contact-process-card" key={step.number}>

                <div className="contact-process-line" />

                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="contact-final-cta">
          <div className="contact-final-cta-content">
            <span className="contact-eyebrow">
              <span className="contact-eyebrow-line" />
              HAVE AN IDEA?
            </span>

            <h2>
              Your Next Project
              <span> Could Start Today.</span>
            </h2>

            <p>
              Let's bring the right people, ideas and technology together to
              create something meaningful.
            </p>
          </div>

          <a href="#contact-form" className="contact-final-cta-button">
            Let's Talk
            <HoverArrow size={19} />
          </a>

          <div className="contact-cta-decoration">
            <Clock3 size={90} />
          </div>
        </section>
      </div>
    </main>
  );
}
