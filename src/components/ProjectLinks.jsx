const linkTypes = [
  { key: "demoUrl", label: "Live site" },
  { key: "sourceUrl", label: "Source code" },
];

const ProjectLinks = ({ project }) =>
  linkTypes
    .filter(({ key }) => project[key])
    .map(({ key, label }) => (
      <a
        key={key}
        href={project[key]}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-blue-600"
      >
        {label}
      </a>
    ));

export default ProjectLinks;
