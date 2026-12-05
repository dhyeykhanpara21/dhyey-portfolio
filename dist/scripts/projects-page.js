// Projects page grid and featured cards initialization
document.addEventListener('DOMContentLoaded', function() {
  const projectGrid = document.getElementById('projectGrid');
  const featuredProjectsGrid = document.getElementById('featuredProjectsGrid');

  if (projectGrid) {
    const projectsData = window.PROJECTS && window.PROJECTS.length > 0
      ? window.PROJECTS.map(p => ({
          title: p.title,
          description: p.desc,
          imgSrc: p.image || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop',
          link: p.demo || '#'
        }))
      : [];

    new ProjectCard(projectGrid, projectsData);
  }

  if (featuredProjectsGrid) {
    const featuredProjectsData = [
      {
        title: "E-Commerce Platform",
        description: "Full-stack e-commerce solution with React, Node.js, and MongoDB. Features include user authentication, payment processing, and admin dashboard.",
        icon: "shopping-cart",
        link: "#"
      },
      {
        title: "Task Management App",
        description: "Collaborative task management application with real-time updates, drag-and-drop interface, and team collaboration features.",
        icon: "check-circle",
        link: "#"
      },
      {
        title: "Data Visualization Dashboard",
        description: "Interactive dashboard for visualizing complex datasets with D3.js and React. Includes filtering, exporting, and custom chart options.",
        icon: "bar-chart-2",
        link: "#"
      }
    ];

    new InfoCard(featuredProjectsGrid, featuredProjectsData);
  }
});
