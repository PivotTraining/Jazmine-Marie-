/** The OvercomeHER name, set the same way on the public site and in the community. */
export function Wordmark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={`font-extrabold leading-none tracking-[-0.045em] ${onDark ? "text-white" : "text-berry-900"} ${className}`}>
      Overcome<span className={onDark ? "text-pink-300" : "text-pink-600"}>HER</span>
    </span>
  );
}
