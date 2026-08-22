/**
 * The editorial spine — every chapter opens with this plate.
 */
export function ChapterPlate({
  chapter,
  label,
  className = "",
}: {
  chapter: string;
  label: string;
  className?: string;
}) {
  return (
    <p className={`chapter-plate ${className}`}>
      <span>CH·{chapter}</span>
      <span>{label}</span>
    </p>
  );
}
