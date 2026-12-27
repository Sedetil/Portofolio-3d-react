import { Link, useParams } from "react-router-dom";
import { projects } from "../constants";
import CTA from "../components/CTA";
import ProjectLinks from "../components/ProjectLinks";

const Section = ({ title, children }) => (
  <div className="mt-10">
    <h2 className="subhead-text">{title}</h2>
    <div className="mt-4 text-slate-500">{children}</div>
  </div>
);

const ProjectDetail = () => {
  const { slug } = useParams();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return (
      <section className="max-container">
        <h1 className="head-text">Project not found</h1>
        <Link to="/projects" className="mt-5 inline-block font-semibold text-blue-600">
          Back to all projects
        </Link>
      </section>
    );
  }

  const facts = [
    ["Role", project.role],
    ["Platform", project.platform],
    ["Built with", project.tech.join(", ")],
  ];

  return (
    <section className="max-container">
      <Link to="/projects" className="font-semibold text-blue-600">
        Back to all projects
      </Link>

      <h1 className="head-text mt-4">
        <span className="blue-gradient_text font-semibold drop-shadow">
          {project.name}
        </span>
      </h1>
      <p className="mt-5 text-slate-500">{project.description}</p>

      <div className="mt-5 flex flex-wrap gap-5 font-poppins empty:hidden">
        <ProjectLinks project={project} />
      </div>

      <dl className="mt-10 grid gap-6 sm:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="mt-1 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-col gap-6">
        {project.images.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`${project.name} screenshot ${index + 1}`}
            className="w-full rounded-xl shadow-card bg-white"
          />
        ))}
      </div>

      <Section title="What it does">
        <ul className="list-disc ml-5 space-y-2">
          {project.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </Section>

      {project.challenge && (
        <Section title="Challenge">{project.challenge}</Section>
      )}
      {project.outcome && <Section title="Outcome">{project.outcome}</Section>}

      <hr className="border-slate-200 mt-16" />

      <CTA />
    </section>
  );
};

export default ProjectDetail;
