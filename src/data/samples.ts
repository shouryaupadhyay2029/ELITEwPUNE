export interface SampleRequest {
  id: string
  label: string
  channel: 'WhatsApp' | 'Email' | 'Slack DM' | 'Brief Example'
  tag: string
  text: string
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: 'bakery-whatsapp',
    label: 'Bakery Website DM',
    channel: 'WhatsApp',
    tag: 'Vague Budget + ASAP',
    text: `Hey! Need a modern website for my bakery ASAP. Should look clean & simple and let customers view our menu and message us on WhatsApp. Let's keep it affordable.`,
  },
  {
    id: 'ps-classic',
    label: 'Ultra-Vague (PS Classic)',
    channel: 'Brief Example',
    tag: '5 Words Only',
    text: `Build a modern website quickly.`,
  },
  {
    id: 'portfolio-friday',
    label: 'Portfolio by Friday',
    channel: 'Slack DM',
    tag: 'Partial Clarity',
    text: `Need a portfolio site by Friday. Clean dark theme, 4 project case studies, and a contact form. I'll send the project text tonight, but I still need something professional that works nicely on phones.`,
  },
  {
    id: 'agency-saas-email',
    label: 'Founder Launch Email',
    channel: 'Email',
    tag: 'Hidden Scope Traps',
    text: `Hi Shourya, we're launching our fitness coaching brand next week and need a sleek landing page with class booking, trainer profiles, and Stripe payments. Keep the design minimal like Apple and make it super fast. Budget is around ₹35,000. Our marketing intern will share logo files on Wednesday. Let's get a basic version live soon and add blog/admin dashboard etc later.`,
  },
]
