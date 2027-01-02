import {
  Accessibility, Code2, Lightbulb, MessagesSquare, PenTool,
  RefreshCw, Route, Target, TrendingUp, Users,
} from "lucide-react";

export const principles = [
  {
    path: "/about/principles/different-minds",
    title: "Different Minds",
    description: "We believe different perspectives bring fresh ideas, creative thinking and better possibilities to every challenge.",
    icon: Users,
    heading: ["Different Minds.", "Better Possibilities."],
    intro: "At NexCraft, we believe meaningful innovation begins with different perspectives. Every individual brings a unique way of thinking, creative instincts and experiences that help us approach challenges from new directions.",
    question: "Whose perspective would change the way we see this problem?",
    opening: {
      title: "Why Different Perspectives Matter",
      body: "A business owner might see a drop in enquiries. A visitor might see a form asking for a budget before they understand the service. A sales colleague might hear the same unanswered question on every call. Bringing those observations together gives us a much clearer place to start.",
      example: "Before redesigning that form, we could test a short explanation of what happens after someone gets in touch. A conversation with the people answering enquiries can reveal an opportunity that a page of analytics would miss.",
    },
    ideas: [
      {
        icon: Lightbulb, title: "Creativity Beyond Conventional Thinking",
        body: "We give early ideas room to compete. A sketch, a few lines of copy and a rough interactive prototype can each answer a different question. We try alternatives while changes are inexpensive, then keep the direction people find clearest.",
      },
      {
        icon: MessagesSquare, title: "Collaboration Makes Ideas Stronger",
        body: "A strategist frames the audience's question. A designer shows how the answer could unfold, a writer finds the right words and a developer tests how it feels on a phone. Reviewing the same prototype lets each person improve the others' work.",
      },
    ],
    practice: {
      icon: Users, title: "Our Way of Working",
      steps: [
        ["Open communication", "Share rough work early and say which decisions are still open."],
        ["Respect for different perspectives", "Invite the people closest to the customer to challenge our assumptions."],
        ["Collaborative problem-solving", "Bring design, content and engineering into the same review."],
        ["Continuous learning", "Record what surprised us and use it to shape the next experiment."],
        ["Constructive feedback", "Name the difficulty, explain who it affects and suggest what to try next."],
      ],
    },
    outcome: {
      title: "What This Means for Our Clients",
      body: "Clients can see the reasoning behind a recommendation and the alternatives we considered. A navigation change might come from customer conversations, while the order of a form might come from watching someone use it. Those connections keep the design usable and the strategy grounded in the needs of the business.",
    },
    closing: "Different minds bring different possibilities. Together, we turn those possibilities into meaningful work.",
  },
  {
    path: "/about/principles/one-vision",
    title: "One Vision",
    description: "We bring creativity, strategy and technology together with one shared vision of building meaningful experiences.",
    icon: Target,
    heading: ["One Vision.", "Every Idea Moving Forward."],
    intro: "Great digital experiences happen when creativity, strategy and technology work towards a shared objective. At NexCraft, we align every stage of a project with the client's vision and the outcome we want to achieve together.",
    question: "What should someone be able to do when this work is finished?",
    opening: {
      title: "Understanding the Bigger Picture",
      body: "At the start of a project we ask who needs the experience, what they already know and where they get stuck. We also ask what the business expects to change and who will maintain the work as the organisation grows.",
      example: "For a studio expanding into a new market, the brief might begin as a request for a new website. A more useful goal could be helping a first-time visitor compare services, recognise relevant work and book the right conversation.",
    },
    ideas: [
      {
        icon: PenTool, title: "Creativity With Purpose",
        body: "A bold opening can establish a brand's character. The next decision is where the eye should travel. We use hierarchy, language and motion to make the offer understandable and the next action easy to find, even on a small screen.",
      },
      {
        icon: Route, title: "Strategy That Creates Direction",
        body: "We review existing content, listen to customer questions and map the route from discovery to decision. The roadmap puts essential tasks first, identifies dependencies and sets review points so everyone knows what the next release needs to prove.",
      },
    ],
    practice: {
      icon: Code2, title: "Technology That Brings Ideas to Life",
      steps: [
        ["Prototype the important interaction", "Try the service comparison with real content and test it with keyboard and touch controls."],
        ["Connect the workflow", "Link the chosen service to the enquiry form so the visitor and the receiving team share the same context."],
        ["Plan for change", "Use reusable components and editable content so a new service can follow the same path without rebuilding the page."],
      ],
    },
    outcome: {
      title: "Alignment at Every Stage",
      body: "Discovery gives us a shared objective. Planning turns it into priorities. During design and development we review working examples against those priorities. Testing follows the original visitor journey from start to finish. At delivery, the team receives the decisions, checks and ownership details it needs to keep that journey working.",
    },
    closing: "One shared vision gives every idea a direction and every solution a purpose.",
  },
  {
    path: "/about/principles/make-an-impact",
    title: "Make an Impact",
    description: "We focus on purposeful work that creates value, solves real problems and makes a lasting difference.",
    icon: TrendingUp,
    heading: ["Make an Impact", "That Matters."],
    intro: "We believe good work should create value beyond its appearance. Every project should solve a meaningful problem, improve an experience or help a business move forward.",
    question: "What will be easier for someone once this goes live?",
    opening: {
      title: "Purpose Before Execution",
      body: "A request for a new booking page is a starting point. We want to know why people abandon a booking or call for help. Walking through the existing process with a customer and the team handling requests can reveal where confidence breaks down.",
      example: "If people leave because they cannot tell whether an appointment is confirmed, a clear confirmation and a way to correct mistakes may be the most valuable part of the work.",
    },
    ideas: [
      {
        icon: Accessibility, title: "Experiences That Solve Real Problems",
        body: "We follow the task on a small screen, with a keyboard and on a slower connection. Clear labels, visible focus, readable contrast and useful error messages help more people finish independently. Fast feedback helps them know when to wait and when to act.",
      },
      {
        icon: Code2, title: "Design and Technology With Meaning",
        body: "A confirmation screen makes a promise. The system behind it has to keep that promise. We design for delays, unavailable times and repeat submissions so people can recover from a problem without losing their work or booking twice.",
      },
    ],
    practice: {
      icon: RefreshCw, title: "Growth Through Continuous Improvement",
      steps: [
        ["Establish a baseline", "Document how the task works today, where people stop and what support staff hear most often."],
        ["Listen after release", "Compare feedback and performance with the original problem. Check whether different devices or access needs change the experience."],
        ["Refine and check again", "Choose one source of friction, test a change and look for unintended effects elsewhere in the journey."],
      ],
    },
    outcome: {
      title: "Measuring What Matters",
      body: "We choose indicators that reflect the business objective. A booking service might track successful confirmations, time to complete and requests for help. A guide might be judged by whether readers find the right next step. We interpret engagement and conversion alongside customer feedback and the effort the team spends resolving issues.",
    },
    closing: "Our goal is not just to complete projects. It is to create work that makes a meaningful difference.",
  },
] as const;
