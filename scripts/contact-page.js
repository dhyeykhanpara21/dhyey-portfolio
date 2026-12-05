// Contact page form initialization
document.addEventListener('DOMContentLoaded', function() {
  const contactContainer = document.getElementById('contactContainer');

  if (contactContainer) {
    new ContactForm(contactContainer, {
      title: "Get In Touch",
      description: "I'm always interested in hearing about new projects and opportunities.",
      phone: "+91 97377 94277",
      email: "dhyey2112004@gmail.com",
      web: { label: "dhyeyportfolio.vercel.app", url: "https://dhyeyportfolio.vercel.app" }
    });
  }
});
