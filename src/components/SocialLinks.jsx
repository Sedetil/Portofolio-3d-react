import { socialLinks } from "../constants";

const SocialLinks = () => (
  <div className="flex flex-wrap items-center gap-5">
    {socialLinks.map(({ name, iconUrl, link }) => (
      <a
        key={name}
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 font-semibold text-blue-600"
      >
        <img src={iconUrl} alt="" className="w-6 h-6 object-contain" />
        {name}
      </a>
    ))}
  </div>
);

export default SocialLinks;
