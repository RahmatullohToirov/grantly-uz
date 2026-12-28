import { Link } from "react-router-dom";

export function Brand({ home = "/" }: { home?: string }) {
  return (
    <Link
      to={home}
      aria-label="Grantly home"
      className="inline-flex h-12 w-[122px] shrink-0 items-center justify-center overflow-hidden rounded-lg align-middle dark:bg-white sm:h-14 sm:w-[148px]"
    >
      {/* Keep the original artwork intact and fit its transparent margins to the header. */}
      <img
        src="/lovable-uploads/d5d5abbb-a27e-4b06-8508-d663f6314de3.png"
        alt="Grantly — Find. Apply. Achieve."
        width="1536"
        height="1024"
        className="w-[125%] max-w-none shrink-0"
      />
    </Link>
  );
}
