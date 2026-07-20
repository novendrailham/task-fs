import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="text-5xl font-bold text-slate-300">404</p>
      <div>
        <h1 className="text-lg font-semibold text-slate-800">Page not found</h1>
        <p className="mt-1 text-sm text-slate-500">
          The page you are looking for does not exist.
        </p>
      </div>
      <Link href="/">
        <Button>Back to tickets</Button>
      </Link>
    </div>
  );
}
