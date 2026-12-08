// Projects page grid initialization with ReadingMorphCard
document.addEventListener('DOMContentLoaded', function() {
  const projectGrid = document.getElementById('projectGrid');

  if (projectGrid && window.ReadingMorphCard) {
    const rawProjects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
    const cardsData = rawProjects.map((p) => {
      const techList = Array.isArray(p.tech)
        ? p.tech.map((t) => String(t).trim()).filter(Boolean)
        : [];
      const primaryTech = techList[0] || 'Full-Stack';
      const backendTech = techList[techList.length - 1] || 'Web';
      const linkUrl = p.demo && p.demo !== '#' ? p.demo : p.source || '#';

      return {
        title: p.title,
        author: techList.slice(0, 3).join(' \u00b7 ') || 'Full-Stack Build',
        synopsis: p.desc,
        stats: [
          { value: `${techList.length}`, label: 'Tech Stack' },
          { value: primaryTech, label: 'Core' },
          { value: backendTech, label: 'Engine' },
          { value: 'Live View', label: 'Mode', restOnly: true },
        ],
        scenes: [
          {
            src: p.image || '/assets/suchitracker.png',
            alt: p.title,
          },
        ],
        tags: techList,
        link: linkUrl,
        resumeLabel: 'Explore Project',
      };
    });

    window.ReadingMorphCard.createProjectGrid(projectGrid, cardsData);
  }
});
