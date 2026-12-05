// Home page services gradient cards initialization
document.addEventListener('DOMContentLoaded', function() {
  const services = [
    {
      title: 'Full-Stack Development',
      desc: 'Building complete web applications with modern frontend frameworks and robust backend systems.',
      gradientFrom: '#ffbc00',
      gradientTo: '#ff0058',
    },
    {
      title: 'UI/UX Design',
      desc: 'Creating beautiful, intuitive interfaces that provide exceptional user experiences.',
      gradientFrom: '#03a9f4',
      gradientTo: '#ff0058',
    },
    {
      title: 'Cloud Solutions',
      desc: 'Deploying and managing scalable applications on cloud platforms like AWS and Azure.',
      gradientFrom: '#ff6b6b',
      gradientTo: '#00d0ff',
    },
  ];

  generateGradientCards('services-cards', services);
});
