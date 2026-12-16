/**
 * Pal Assistant Knowledge Base
 * Combined from Dhyey Khanpara's latest_resume.pdf, Dhyey_Khanpara_Profile.pdf,
 * portfolio project data (scripts/data.js), and verified certificate records.
 */
(function () {
  "use strict";

  window.PAL_ASSISTANT_DATA = {
    assistant: {
      name: "Pal Assistant",
      subtitle: "Always here to help",
    },
    profile: {
      name: "Dhyey Khanpara",
      headline: "Full Stack Developer | DevSecOps Engineer | Cloud",
      location: "Ahmedabad, Gujarat",
      email: "dhyey2112004@gmail.com",
      phone: "+91 97377 94277",
      website: "https://dhyeyportfolio.vercel.app",
      summary:
        "Full Stack Developer building responsive, scalable web applications with a steady focus on performance, security, and maintainability.",
      socials: [
        { label: "GitHub", url: "https://github.com/dhyeykhanpara21" },
        { label: "LinkedIn", url: "https://www.linkedin.com/in/dhyeykhanpara2112004/" },
        { label: "X (Twitter)", url: "https://x.com/khanpara_dhyey" },
        { label: "Instagram", url: "https://www.instagram.com/_dhyey_21/" },
      ],
    },
    attachments: [
      {
        id: "resume-pdf",
        title: "Dhyey_Khanpara_Resume.pdf",
        shortLabel: "Resume (PDF)",
        meta: "Latest Resume • PDF",
        url: "/assets/docs/Dhyey_Khanpara_Resume.pdf",
        downloadName: "Dhyey_Khanpara_Resume.pdf",
      },
      {
        id: "profile-deck-pdf",
        title: "Dhyey_Khanpara_Profile.pdf",
        shortLabel: "Profile Deck (PDF)",
        meta: "Portfolio Presentation • PDF",
        url: "/assets/docs/Dhyey_Khanpara_Profile.pdf",
        downloadName: "Dhyey_Khanpara_Profile.pdf",
      },
    ],
    skills: {
      languages: ["Python", "JavaScript", "TypeScript", "HTML", "CSS", "SQL"],
      frameworks: ["Django", "Flask", "React.js", "Express.js", "Next.js", "Node.js"],
      databases: ["MongoDB", "Neo4j", "PostgreSQL", "Turso", "SQL"],
      cloudDevSecOps: [
        "Google Cloud (GCP)",
        "Firebase",
        "Vercel",
        "Render",
        "Railway",
        "Hostinger",
        "Docker",
        "CI/CD",
        "Kubernetes",
      ],
      toolsDesign: ["Git", "GitHub", "n8n", "Figma", "Canva"],
      aiTools: ["Claude", "ChatGPT", "Gemini", "Copilot", "Perplexity"],
    },
    experience: [
      {
        role: "DevSecOps Engineer",
        company: "Aphelioncyber",
        period: "Mar 2025 – Current",
        summary:
          "Built scalable full-stack applications (React, Django, Flask, SQL, CSS), addressed application vulnerabilities through secure coding and testing, and managed Docker containers, CI/CD pipelines, and cloud monitoring.",
      },
      {
        role: "Full Stack Developer Intern",
        company: "WebCodeGenie",
        period: "Sep 2024 – Feb 2025",
        summary:
          "Developed full-stack features with React.js, Django, and Flask in agile workflows; built state management and RESTful APIs; deployed and maintained applications across GCP, Render, and Vercel.",
      },
      {
        role: "Full Stack Developer Intern",
        company: "Codage Habitation",
        period: "Mar 2024 – Aug 2024",
        summary:
          "Built modern full-stack web apps with React.js, Node.js, Express, and MongoDB; participated in agile sprints, Docker containerization, and collaborative Git workflows.",
      },
    ],
    education: [
      {
        institution: "LDRP Institute of Technology and Research",
        degree: "B.E. in Computer Engineering",
        period: "July 2021 – June 2025",
        score: "Computer Engineering",
      },
      {
        institution: "Dev International School",
        degree: "12th (PCM)",
        period: "April 2019 – April 2021",
        score: "90.83%",
      },
    ],
    featuredProjects: [
      {
        name: "NixKart",
        stack: ["HTML", "CSS", "JavaScript", "Django", "SQL", "Neo4j"],
        summary:
          "Custom e-commerce platform enabling seamless online shopping experiences with structured product management and interactive storefront architecture.",
        url: "https://nixkart.vercel.app/",
      },
      {
        name: "Reshape",
        stack: ["HTML", "CSS", "TypeScript", "JavaScript", "MongoDB"],
        summary:
          "Comprehensive fitness platform with dedicated dashboards for Admin, Trainer, and User roles to coordinate training plans and member management.",
        url: "/projects",
      },
      {
        name: "Trecly Tag",
        stack: ["React", "TypeScript", "Django", "Node.js", "PostgreSQL", "Docker", "Kubernetes"],
        summary:
          "QR-based stock & inventory traceability platform delivering real-time scan history and warehouse tracking with containerized microservices.",
        url: "https://demo.tracelytag.com/",
      },
    ],
    certifications: {
      highlights: [
        "90+ Google Cloud Skill Badges",
        "4 Claude Academy Verified Badges (Claude Code 101, Building with the Claude API, Introduction to Model Context Protocol, MCP Advanced Topics)",
        "Certified in Python for Data Science – NPTEL",
        "Semifinalist in SSIP Hackathon",
        "Verified Credly Cloud & Development credentials (synced on Certificates page)",
      ],
      claudeBadges: [
        "Claude Code 101",
        "Building with the Claude API",
        "Introduction to Model Context Protocol",
        "Model Context Protocol: Advanced topics",
      ],
    },
    quickPrompts: [
      { id: "resume", label: "Download Resume (PDF)", query: "Send me Dhyey's Resume PDF for download", highlight: true },
      { id: "profile", label: "Download Profile Deck (PDF)", query: "Send me Dhyey's Profile Presentation PDF", highlight: true },
      { id: "skills", label: "Skills & Tech Stack", query: "What are Dhyey's technical skills and stack?" },
      { id: "experience", label: "Work Experience", query: "Tell me about Dhyey's work experience" },
      { id: "projects", label: "Projects & Reshape", query: "Show Dhyey's key projects including Reshape" },
      { id: "certs", label: "Certifications", query: "What certifications and badges does Dhyey have?" },
      { id: "education", label: "Education", query: "What is Dhyey's education background?" },
      { id: "contact", label: "Contact Info", query: "How can I contact Dhyey Khanpara?" },
    ],
    introMessages: [
      {
        id: "pal-intro-1",
        sender: "assistant",
        content:
          "Welcome! I'm Pal Assistant, Dhyey Khanpara's portfolio guide. Select any option below to inspect his Full Stack & DevSecOps profile or download his Resume & Profile Deck directly.",
        attachments: ["resume-pdf", "profile-deck-pdf"],
      },
      {
        id: "pal-intro-2",
        sender: "user",
        content: "What does Dhyey specialize in right now?",
      },
      {
        id: "pal-intro-3",
        sender: "assistant",
        content:
          "Dhyey is a DevSecOps Engineer at Aphelioncyber (since Mar 2025) and Computer Engineering graduate (LDRP ITR, 2025). He builds full-stack systems using React, Next.js, Django, Flask, Docker, CI/CD, and Google Cloud.",
        links: [
          { label: "View Experience", href: "/experience" },
          { label: "Explore Projects", href: "/projects" },
        ],
      },
    ],
  };
})();
