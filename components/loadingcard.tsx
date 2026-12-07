"use client";
export default function LoadingCard() {
  return (
    <div className="bg-mist-800 p-6 rounded animate-pulse" aria-hidden="true">
      <div className="h-9 mb-2 flex items-center">
        <div className="h-7 w-2/3 rounded bg-mist-700" />
      </div>
      <div className="h-7 flex items-center">
        <div className="h-5 w-1/2 rounded bg-mist-700" />
      </div>
    </div>
  );
}
