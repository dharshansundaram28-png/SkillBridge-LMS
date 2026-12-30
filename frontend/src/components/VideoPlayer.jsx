const VideoPlayer = ({ lesson }) => {
  const videoUrl = lesson?.video?.url || "";

  if (!lesson) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-slate-900 text-sm text-slate-400">
        Select a lesson to start watching.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl bg-slate-950 shadow-sm">
        {videoUrl ? (
          <video
            key={videoUrl}
            src={videoUrl}
            controls
            controlsList="nodownload"
            className="aspect-video w-full"
          >
            Your browser does not support HTML5 video playback.
          </video>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center text-sm text-slate-400">
            No video uploaded for this lesson yet.
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{lesson.title}</h2>
          {lesson.description ? (
            <p className="mt-1 text-sm text-slate-600">{lesson.description}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2 text-xs">
          {lesson.isFreePreview && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
              Free Preview
            </span>
          )}
          {lesson.duration ? (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
              {lesson.duration} min
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;