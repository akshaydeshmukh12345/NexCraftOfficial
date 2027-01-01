type HoverArrowProps = {
  size?: number;
  direction?: "right" | "left" | "down";
  className?: string;
};

export default function HoverArrow({ size, direction = "right", className }: HoverArrowProps) {
  const angle = { right: 0, left: 180, down: 90 }[direction];

  return (
    <svg
      className={className ? `${className} nc-arrow` : "nc-arrow"}
      width={size ?? "1em"}
      height={size ?? "0.833em"}
      viewBox="0 0 12 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={`rotate(${angle} 6 5)`}>
        <path className="nc-arrow-line" d="M1 5h7.25" />
        <path className="nc-arrow-tip" d="M3 1.5L6.5 5 3 8.5" />
      </g>
    </svg>
  );
}
