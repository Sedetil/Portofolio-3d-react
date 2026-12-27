// Plain HTML spinner: Loader.jsx needs a 3D canvas and would pull in three.js.
const PageLoader = () => (
  <div className="flex h-screen items-center justify-center" role="status" aria-label="Loading">
    <div className="w-20 h-20 border-2 border-opacity-20 border-blue-500 border-t-blue-500 rounded-full animate-spin" />
  </div>
);

export default PageLoader;
