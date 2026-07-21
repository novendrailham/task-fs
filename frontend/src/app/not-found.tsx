import { FileQuestion } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
        <FileQuestion className="size-6" />
      </span>
      <div>
        <h1 className="text-lg font-semibold text-zinc-900">Page not found</h1>
        <p className="mt-1 text-sm text-zinc-500">The page you are looking for does not exist.</p>
      </div>
      <Link href="/">
        <Button>Back to tickets</Button>
      </Link>
    </div>
  );
}
