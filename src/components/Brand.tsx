import { Link } from "react-router-dom";

export function Brand({ home = "/" }: { home?: string }) {
  return (
    <Link to={home} className="inline-flex items-center gap-2.5 text-[1.7rem] font-bold tracking-[-.055em] leading-none" aria-label="Grantly home">
      <img src="/grantly.svg" width="37" height="37" alt="" />
      Grantly
    </Link>
  );
}
