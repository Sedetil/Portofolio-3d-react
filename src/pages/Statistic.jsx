import Statistic from "../components/Statistic";
import Certificates from "../components/Certificates";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
} from "recharts";

const projectData = [
  { tahun: "2021", project: 2 },
  { tahun: "2022", project: 4 },
  { tahun: "2023", project: 3 },
  { tahun: "2024", project: 1 },
  { tahun: "2025", project: 3 },
];

// Years of experience per field
const experienceData = [
  { bidang: "Frontend", tahun: 2 },
  { bidang: "Backend", tahun: 1 },
  { bidang: "UI/UX", tahun: 1 },
];

const StatisticPage = () => {
  return (
    <section className="max-container flex flex-col items-center justify-center min-h-[60vh] px-2 sm:px-4 md:px-8">
      <h1 className="head-text mb-4 text-center">Statistics & Achievements</h1>
      <p className="text-slate-600 mb-2 text-center max-w-xl">
        Here is a brief summary of my achievements, experience and statistics in
        the world of software development and technology.
      </p>
      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-2xl">
          <Statistic />
        </div>

        {/* Projects per year */}
        <div className="w-full max-w-2xl mt-8 bg-white/80 rounded-xl shadow p-4 sm:p-6 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold mb-2 text-center">
            Projects per Year
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={projectData}
              margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="tahun" interval={0} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="project"
                fill="#3b82f6"
                name="Projects"
                barSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Experience pie chart */}
        <div className="w-full max-w-2xl mt-4 bg-white/80 rounded-xl shadow p-4 sm:p-6 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold mb-2 text-center">
            Years of Experience by Field
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={experienceData}
                dataKey="tahun"
                nameKey="bidang"
                cx="50%"
                cy="50%"
                outerRadius={70}
                fill="#6366f1"
                label
              />
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Certificates */}
        <div className="w-full max-w-5xl mt-4 bg-white/80 rounded-xl shadow p-4 sm:p-6 mb-12">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-center">
            My Certificates
          </h2>
          <Certificates />
        </div>
      </div>
    </section>
  );
};

export default StatisticPage;
