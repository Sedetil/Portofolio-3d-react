import React from "react";
import {
  FaAward,
  FaBriefcase,
  FaCertificate,
  FaFolderOpen,
} from "react-icons/fa";

const stats = [
  {
    icon: <FaFolderOpen className="text-3xl text-blue-500" />,
    label: "Projects",
    value: "10+",
  },
  {
    icon: <FaBriefcase className="text-3xl text-green-500" />,
    label: "Years of Experience",
    value: "3",
  },
  {
    icon: <FaCertificate className="text-3xl text-yellow-500" />,
    label: "Certificates",
    value: "16",
  },
];

const Statistic = () => (
  <div className="w-full flex flex-wrap justify-center gap-8 my-8">
    {stats.map((stat, idx) => (
      <div
        key={stat.label}
        className="flex flex-col items-center bg-white/80 rounded-xl shadow-lg px-6 py-4 min-w-[120px]"
      >
        {stat.icon}
        <span className="text-2xl font-bold mt-2">{stat.value}</span>
        <span className="text-sm text-slate-600 mt-1">{stat.label}</span>
      </div>
    ))}
  </div>
);

export default Statistic;
