import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card p-8 text-center">
      <h1 className="mb-2 text-2xl font-bold">Page not found</h1>
      <Link href="/" className="btn-primary mt-4">
        Back to lectures
      </Link>
    </div>
  );
}
