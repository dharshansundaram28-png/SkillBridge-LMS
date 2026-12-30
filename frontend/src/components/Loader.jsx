const Loader = ({ label = "Loading...", fullScreen = false }) => {
  const containerClass = fullScreen
    ? "min-h-screen flex flex-col items-center justify-center gap-3 bg-white/80"
    : "py-10 flex flex-col items-center justify-center gap-3";

  return (
    <div
      className={containerClass}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="h-9 w-9 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin" />
      <p className="text-sm font-medium text-gray-600">{label}</p>
    </div>
  );
};

export default Loader;