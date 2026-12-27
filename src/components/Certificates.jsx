import { useState } from "react";
import { certificates, FEATURED_COUNT } from "../constants/certificates";

const Certificates = () => {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? certificates : certificates.slice(0, FEATURED_COUNT);

  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map(({ title, issuer, year, imageUrl, link }) => (
          <li key={link}>
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="block h-full rounded-lg overflow-hidden shadow border border-slate-200 bg-white hover:shadow-lg transition-shadow"
            >
              <img
                src={imageUrl}
                alt=""
                width={800}
                height={566}
                loading="lazy"
                className="w-full h-auto border-b border-slate-200"
              />
              <div className="p-4">
                <h3 className="font-poppins font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {issuer}, {year}
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          className="btn"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `View all ${certificates.length} certificates`}
        </button>
      </div>
    </>
  );
};

export default Certificates;
