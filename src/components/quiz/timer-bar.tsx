"use client";

export default function TimerBar({
  progress,
  timeLeftSeconds,
}: {
  progress: number;
  timeLeftSeconds: number;
}) {
  const isUrgent = progress < 0.3;
  const isWarning = progress < 0.5;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className={`text-sm font-bold ${isUrgent ? "text-red-500" : isWarning ? "text-yellow-500" : "text-gray-600"}`}>
          {timeLeftSeconds}s
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-100 ${
            isUrgent
              ? "bg-red-500"
              : isWarning
              ? "bg-yellow-500"
              : "bg-primary"
          }`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
