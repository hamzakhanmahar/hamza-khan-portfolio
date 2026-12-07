/**
 * How Hamza works, stage by stage. Every stage restates work described on the CV
 * (experience.js: gathering requirements with stakeholders, REST APIs and MongoDB,
 * React interfaces with JWT / role-based access, Git & GitHub workflows, on-schedule delivery).
 * `shape` picks the particle formation in src/components/ProcessField.jsx.
 */
export const process = [
  {
    id: 'requirements',
    title: 'Requirements',
    text: 'Every build starts with the business need: working with stakeholders and clients to gather requirements and agree on milestones.',
    tags: ['Requirements', 'Communication', 'Milestones'],
    shape: 'bubble',
  },
  {
    id: 'architecture',
    title: 'Architecture',
    text: 'Designing the data model and the API contract: MongoDB schemas, Express routes and a clean MVC structure.',
    tags: ['MongoDB', 'REST APIs', 'MVC'],
    shape: 'layers',
  },
  {
    id: 'build',
    title: 'Build',
    text: 'Responsive React interfaces made of reusable components, wired to secure JWT authentication and role-based access.',
    tags: ['React.js', 'JWT', 'Role-based access'],
    shape: 'browser',
  },
  {
    id: 'delivery',
    title: 'Delivery',
    text: 'Shipping through Git and GitHub workflows, keeping clients updated along the way and delivering on schedule.',
    tags: ['Git', 'GitHub', 'On-time delivery'],
    shape: 'branches',
  },
]
