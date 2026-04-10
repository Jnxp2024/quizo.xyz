import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm text-center">
        <div className="mb-8">
          <h1 className="text-5xl font-extrabold text-primary">Quizo</h1>
          <p className="mt-3 text-lg text-gray-600">
            Test your knowledge. Earn points. Win prizes.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/signup"
            className="block w-full rounded-xl bg-primary py-3.5 text-center text-lg font-semibold text-white shadow-lg transition-transform active:scale-95"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="block w-full rounded-xl border-2 border-primary py-3.5 text-center text-lg font-semibold text-primary transition-transform active:scale-95"
          >
            Log In
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-primary">10+</div>
            <div className="text-xs text-gray-500">Categories</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">500+</div>
            <div className="text-xs text-gray-500">Questions</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">Weekly</div>
            <div className="text-xs text-gray-500">Prizes</div>
          </div>
        </div>
      </div>
    </div>
  );
}
