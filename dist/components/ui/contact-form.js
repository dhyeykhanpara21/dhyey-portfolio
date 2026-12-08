// Contact Form Component
// Vanilla JavaScript implementation

class ContactForm {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      title: options.title || "Contact Us",
      description: options.description || "We are available for questions, feedback, or collaboration opportunities. Let us know how we can help!",
      phone: options.phone || "(123) 34567890",
      email: options.email || "email@example.com",
      web: options.web || { label: "shadcnblocks.com", url: "https://shadcnblocks.com" }
    };
    
    this.init();
  }

  init() {
    this.render();
  }

  render() {
    const contactHTML = `
      <section class="contact-section">
        <div class="contact-container">
          <div class="contact-header">
            <h1 class="contact-title heading-contact">${this.options.title}</h1>
            <p class="contact-description">${this.options.description}</p>
          </div>

          <div class="contact-details-strip">
            <div class="contact-detail-card">
              <span class="contact-detail-label">Phone</span>
              <span class="contact-detail-value">${this.options.phone}</span>
            </div>
            <div class="contact-detail-card">
              <span class="contact-detail-label">Email</span>
              <a href="mailto:${this.options.email}" class="contact-detail-value">${this.options.email}</a>
            </div>
            <div class="contact-detail-card">
              <span class="contact-detail-label">Web</span>
              <a href="${this.options.web.url}" target="_blank" rel="noopener noreferrer" class="contact-detail-value">${this.options.web.label}</a>
            </div>
          </div>

          <div id="contactWorkflowMount"></div>
        </div>
      </section>
    `;

    this.container.innerHTML = contactHTML;

    const workflowMount = this.container.querySelector('#contactWorkflowMount');
    if (workflowMount && window.InteractiveWorkflowBlueprint) {
      this.workflow = window.InteractiveWorkflowBlueprint.createWorkflowForm(workflowMount, {
        recipientEmail: this.options.email,
        title: 'Send a Message · Interactive Flow',
      });
    }
  }
}

// Export for use in other files
window.ContactForm = ContactForm;