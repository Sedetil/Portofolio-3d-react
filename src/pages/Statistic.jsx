import Statistic from "../components/Statistic";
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

        {/* Certificates on Google Drive */}
        <div className="w-full max-w-5xl mt-4 bg-white/80 rounded-xl shadow p-4 sm:p-6 mb-12">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 text-center">
            My Certificates
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              "https://drive.google.com/file/d/18XFLGmNTHfHjHzRUK-Lq-mj2RaZUGM67/preview",
              "https://drive.google.com/file/d/1wk6QG6gMdyRFr3innEQFR5JQrD3dbnJQ/preview",
              "https://drive.google.com/file/d/1BHxP70j_uFT9683GTKGf5Te0n7GpaK4w/preview",
              "https://drive.google.com/file/d/1RWX6S1kMvluYTu3yzQik-ulitAwIyqmN/preview",
              "https://drive.google.com/file/d/1p6iHJ9HTnup1_uJNGRmwZ12KEuK2sq0d/preview",
              "https://drive.google.com/file/d/1_gXxa3_MTJKf9rKe4EMzBszQoawejMNU/preview",
              "https://drive.google.com/file/d/1pU2G6ARxE8d-Gq31KrPyJKx8i0cZeza1/preview",
              "https://drive.google.com/file/d/1hdhNe0vjAQUBUb7doWXktU3fzMIrBCvk/preview",
              "https://drive.google.com/file/d/12Utvqh477w6ZTm7xj84Wpft49BaskM37/preview",
              "https://drive.google.com/file/d/1BNyZpYFmhCYt49eQ4HQ5A1JsOL2DCacL/preview",
              "https://drive.google.com/file/d/11cM8WW68tzk0Xu8Akf-w4HJxdDtIL06y/preview",
              "https://drive.google.com/file/d/1M40j6-vf80fSxiDNBH7RrzsRsOwsEALI/preview",
              "https://drive.google.com/file/d/17Kae4kkLSZ_z9Q_IAVM9Y3Kdt_l-WL4o/preview",
              "https://drive.google.com/file/d/1_EjV5lG23hJfQvgi-D3CzFeKNk5vdnsO/preview",
              "https://drive.google.com/file/d/1M5gzQijCbqvzii-_khNc2n4_ob2Tf50s/preview",
              "https://drive.google.com/file/d/1xhUekPXX-UyaVWEjCoqCfac-4vN6mvCA/preview"
            ].map((src, idx) => (
              <div key={src} className="flex flex-col items-center w-full">
                <div className="w-full max-w-[320px] aspect-[16/11] rounded-lg overflow-hidden shadow border border-slate-200 bg-white">
                  <iframe
                    src={src}
                    width="100%"
                    height="100%"
                    allow="autoplay"
                    title={`Certificate ${idx + 1}`}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", border: "none" }}
                  ></iframe>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatisticPage;
