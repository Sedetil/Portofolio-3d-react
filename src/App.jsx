import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import PageLoader from "./components/PageLoader";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";

const About = lazy(() => import("./pages/About"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const Statistic = lazy(() => import("./pages/Statistic"));
const Contact = lazy(() => import("./pages/Contact"));
const Soon = lazy(() => import("./pages/Soon"));

const App = () => (
  <Router>
    <Navbar />
    <ScrollToTop />
    <main>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/statistic" element={<Statistic />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/soon" element={<Soon />} />
        </Routes>
      </Suspense>
    </main>
  </Router>
);

export default App;
