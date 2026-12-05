// Skills page radial orbital timeline and FAQ accordion initialization
const skillsData = [
  {
    id: 1,
    title: "JavaScript",
    date: "2020-Present",
    content: "Proficient in modern JavaScript (ES6+), asynchronous programming, and frameworks like React and Node.js.",
    category: "Frontend",
    lucideIcon: "code",
    relatedIds: [2, 3],
    status: "completed",
    energy: 90
  },
  {
    id: 2,
    title: "React",
    date: "2021-Present",
    content: "Experienced in building scalable web applications with React, Redux, and modern hooks.",
    category: "Frontend",
    lucideIcon: "component",
    relatedIds: [1, 3, 4],
    status: "completed",
    energy: 85
  },
  {
    id: 3,
    title: "Node.js",
    date: "2020-Present",
    content: "Building RESTful APIs and microservices with Node.js, Express, and MongoDB.",
    category: "Backend",
    lucideIcon: "server",
    relatedIds: [1, 2],
    status: "completed",
    energy: 80
  },
  {
    id: 4,
    title: "Python",
    date: "2019-Present",
    content: "Used for data analysis, automation scripts, and backend services with Flask and Django.",
    category: "Backend",
    lucideIcon: "terminal",
    relatedIds: [2, 5],
    status: "completed",
    energy: 75
  },
  {
    id: 5,
    title: "Database Design",
    date: "2020-Present",
    content: "Experience with SQL and NoSQL databases including PostgreSQL, MySQL, and MongoDB.",
    category: "Database",
    lucideIcon: "database",
    relatedIds: [3, 4],
    status: "completed",
    energy: 70
  },
  {
    id: 6,
    title: "DevOps",
    date: "2021-Present",
    content: "Containerization with Docker, CI/CD pipelines, and cloud deployment on AWS and GCP.",
    category: "Tools",
    lucideIcon: "settings",
    relatedIds: [3, 5],
    status: "in-progress",
    energy: 65
  }
];

document.addEventListener('DOMContentLoaded', function() {
  const timelineContainer = document.getElementById('skills-timeline');
  if (timelineContainer) {
    new RadialOrbitalTimeline(timelineContainer, skillsData);
  }

  const faqContainer = document.getElementById('skillsFAQ');
  if (faqContainer) {
    const faqItems = [
      {
        title: 'What do you enjoy outside of technology?',
        content: 'When I’m not coding, I enjoy playing cricket for the team spirit and discipline it builds, chess for strategic thinking and patience, and mobile games to relax and unwind. These activities help me stay focused, competitive, and mentally sharp.'
      },
      {
        title: 'How do you stay updated with the latest technologies?',
        content: 'I regularly contribute to open-source projects, attend tech meetups and conferences, and maintain a personal blog where I document my learning journey. I also experiment with new frameworks and tools in side projects to gain hands-on experience.'
      },
      {
        title: 'What\'s your approach to learning new skills?',
        content: 'I follow a practical approach to learning - building real projects while learning new technologies. I start with documentation and tutorials, then move on to creating small projects, and finally contribute to larger ones. This helps me understand both the theoretical and practical aspects of a technology.'
      },
      {
        title: 'Can you work with remote teams?',
        content: 'Yes, I have extensive experience working with remote teams across different time zones. I\'m proficient with collaboration tools like Slack, Zoom, and Git, and I understand the importance of clear communication and documentation in remote environments.'
      },
      {
        title: 'What do you enjoy outside of technology?',
        content: 'When I\'m not coding, I enjoy playing cricket for the team spirit and discipline it builds, chess for strategic thinking and patience, and mobile games to relax and unwind. These activities help me stay focused, competitive, and mentally sharp.'
      }
    ];

    new Accordion(faqContainer, faqItems, {
      collapsible: true,
      defaultValue: 'item-1'
    });
  }
});
