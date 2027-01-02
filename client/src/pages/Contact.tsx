import { ResponsiveCards } from "./services/CardSlider";
import HoverArrow from "../components/HoverArrow";
import { supportEmail, businessPhone } from "../contactDetails";
import { useLocation } from "react-router-dom";
import { useRef, useState, type FormEvent } from "react";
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
} from "lucide-react";

import "./Contact.css";

const contactOptions = [
  {
    icon: Mail,
    title: "Email Us",
    description: "Have a project in mind? Write to our team.",
    value: supportEmail,
    href: "mailto:" + supportEmail + "?subject=" + encodeURIComponent("Project Enquiry – NexCraft"),
    detail: "Project discussions and general enquiries",
  },
  {
    icon: Phone,
    title: "Talk to Our Team",
    description: "Let's discuss your ideas and requirements.",
    value: businessPhone,
    href: "tel:" + businessPhone,
    detail: "Discuss your project requirements",
  },
  {
    icon: MessageCircle,
    title: "Project Enquiries",
    description: "Tell us what you're planning to build.",
    value: "Start a conversation",
    href: "#project-enquiry",
    detail: "Share your goals and expectations",
  },
];

const options = {
  projectType: ["New Website", "Website Redesign", "Web Application", "Mobile Application", "Digital Marketing", "Branding & Design", "Other"],
  budget: ["Under ₹25,000", "₹25,000–₹50,000", "₹50,000–₹1,00,000", "₹1,00,000–₹3,00,000", "Above ₹3,00,000", "Not Decided"],
  timeline: ["ASAP", "Within 2–4 Weeks", "Within 1–2 Months", "Within 3 Months", "Flexible"],
  preferredContactMethod: ["Email", "Phone", "WhatsApp"],
};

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
  const { search } = useLocation();
  const requested = new URLSearchParams(search).get("service");
  const [selection, setSelection] = useState<string | null>(null);
  const selectedService = selection ?? services.find(item => item.slug === requested)?._id ?? "";

  const [submit, { isLoading: sending }] = useSubmitContactMutation();
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [method, setMethod] = useState("");
  const pending = useRef(false);
  const needsPhone = method === "Phone" || method === "WhatsApp";

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const field = (name: string) => String(fields.get(name) || "").trim();
    const phone = field("phone").replace(/[ ()-]/g, "");
    const service = field("service") === "other" ? "" : field("service");
    const projectType = field("projectType");
    const budget = field("budget");
    const timeline = field("timeline");
    const reference = field("reference");
    const wantsProject = !!(service || projectType || budget || timeline || method || reference);

    if ((needsPhone || phone) && !/^\+?\d{10,15}$/.test(phone)) {
      setFailed(true);
      setNotice("Enter 10 to 15 digits for your phone number, with an optional leading +.");
      form.querySelector<HTMLInputElement>("[name=phone]")?.focus();
      return;
    }
    const privacyConsent = wantsProject && window.confirm(
      "Do you consent to NexCraft storing your project details and contacting you about this enquiry? See /privacy for the privacy policy."
    );
    if (wantsProject && !privacyConsent) return;

    pending.current = true;
    setNotice("");
    setFailed(false);
    try {
      const result = await submit({
        name: field("name"), email: field("email"), phone, company: field("company"),
        service, message: field("message"), privacyConsent,
        projectType, budget, timeline, preferredContactMethod: method,
        referenceUrls: reference ? [reference] : [],
      }).unwrap();
      form.reset();
      setSelection("");
      setMethod("");
      setNotice(result.message);
    } catch (error) {
      setFailed(true);
      setNotice((error as { data?: { message?: string } }).data?.message || "Unable to submit. Please try again.");
    } finally {
      pending.current = false;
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

                <h2>Your Next Big Idea Starts Here.</h2>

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
        <ResponsiveCards grid="contact-options-grid" label="contact options" as="section">
          {contactOptions.map((option) => {
            const Icon = option.icon;

            return (
              <a className="contact-option-card" key={option.title} href={option.href}>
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
              </a>
            );
          })}
        </ResponsiveCards>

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
                <h3 id="project-enquiry" tabIndex={-1}>Project Enquiry</h3>
                <p>Fill in the details below to get started.</p>
              </div>

              <div className="contact-form-heading-icon">
                <Send size={22} />
              </div>
            </div>

            <form
              className="contact-form"
              onSubmit={send}
              onChange={() => { if (notice) setNotice(""); }}
              aria-busy={sending}
            >
              <div className="contact-form-row">
                <label>
                  Full Name
                  <input
                    type="text"
                    name="name" autoComplete="name" maxLength={100} required
                    placeholder="Enter your full name"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    name="email" autoComplete="email" maxLength={200} required
                    placeholder="Enter your email"
                  />
                </label>
              </div>

              <div className="contact-form-row">
                <label>
                  Phone Number {needsPhone ? "(required)" : "(optional)"}
                  <input
                    type="tel"
                    name="phone" autoComplete="tel" required={needsPhone} maxLength={25}
                    placeholder="Enter your phone number"
                  />
                </label>

                <label>
                  Company / Business (optional)
                  <input
                    type="text"
                    name="company" autoComplete="organization" maxLength={150}
                    placeholder="Your company name"
                  />
                </label>
              </div>

              <label>
                Service Interested In (optional)
                <select name="service" value={selectedService} onChange={event => setSelection(event.target.value)}>
                  <option value="">{isLoading ? "Loading services..." : isError ? "Services unavailable" : "Select a service"}</option>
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

              <details className="contact-project-details">
                <summary>Project and contact preferences (optional)</summary>
                <div className="contact-form-row">
                  <label>
                    Project Type
                    <select name="projectType" defaultValue="">
                      <option value="">Choose project type</option>
                      {options.projectType.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label>
                    Preferred Contact Method
                    <select name="preferredContactMethod" value={method} onChange={event => setMethod(event.target.value)}>
                      <option value="">No preference</option>
                      {options.preferredContactMethod.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                </div>
                <div className="contact-form-row">
                  <label>
                    Estimated Budget
                    <select name="budget" defaultValue="">
                      <option value="">Choose a budget</option>
                      {options.budget.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label>
                    Expected Timeline
                    <select name="timeline" defaultValue="">
                      <option value="">Choose a timeline</option>
                      {options.timeline.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                </div>
                <label>
                  Reference Website / Project Link
                  <input type="url" name="reference" placeholder="https://example.com" maxLength={1000}
                    pattern="[Hh][Tt][Tt][Pp][Ss]?://.+" title="Use a full http:// or https:// website address." />
                </label>
              </details>

              <div className="contact-form-bottom">
                <span role={failed ? "alert" : "status"}>
                  {!failed && <ShieldCheck size={16} />}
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

          <ResponsiveCards grid="contact-process-grid" label="contact process">
            {workSteps.map((step) => (
              <article className="contact-process-card" key={step.number}>

                <div className="contact-process-line" />

                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </ResponsiveCards>
        </section>
      </div>
    </main>
  );
}
