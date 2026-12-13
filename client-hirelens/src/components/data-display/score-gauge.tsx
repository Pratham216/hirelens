import type { DescribeArcOptions } from "@/components/data-display/score-gauge.types";

const describeArc = ({
  x,
  y,
  radius,
  startAngle,
  endAngle,
}: DescribeArcOptions): string => {
  const polarToCartesian = (
    centerX: number,
    centerY: number,
    rad: number,
    angleInDegrees: number
  ) => {
    const angleInRadians = ((angleInDegrees - 180) * Math.PI) / 180.0;
    return {
      x: centerX + rad * Math.cos(angleInRadians),
      y: centerY + rad * Math.sin(angleInRadians),
    };
  };
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  return [
    "M",
    start.x,
    start.y,
    "A",
    radius,
    radius,
    0,
    0,
    0,
    end.x,
    end.y,
  ].join(" ");
};

interface ScoreGaugeProps {
  score: number | string | null | undefined;
}

const ScoreGauge = ({ score }: ScoreGaugeProps) => {
  const rawScore: number =
    score === null || score === undefined || typeof score === "string"
      ? Number.parseFloat(score as string)
      : score;

  if (Number.isNaN(rawScore)) {
    return <span className="text-black text-sm">N/A</span>;
  }

  const segments = [
    { range: [0, 25], startAngle: 0, endAngle: 45, color: "#c20000" },
    { range: [26, 50], startAngle: 45, endAngle: 90, color: "#f59e0b" },
    { range: [51, 79], startAngle: 90, endAngle: 142.2, color: "#3d5afe" },
    { range: [80, 100], startAngle: 142.2, endAngle: 180, color: "#008c45" },
  ];
  const getActiveSegment = (segmentScore: number) => {
    for (const segment of segments) {
      if (
        segmentScore >= segment.range[0] &&
        segmentScore <= segment.range[1]
      ) {
        return segment;
      }
    }
    return segments[0];
  };

  const activeSegment = getActiveSegment(rawScore);

  return (
    <div className="flex h-12.5 min-w-17.5 flex-col items-center">
      <svg
        className="block"
        height="32"
        shapeRendering="geometricPrecision"
        viewBox="0 0 120 65"
        width="60"
      >
        <title>AI Score gauge</title>
        <g>
          {segments.map((segment) => (
            <path
              className="text-border"
              d={describeArc({
                x: 60,
                y: 60,
                radius: 40,
                startAngle: segment.startAngle,
                endAngle: segment.endAngle,
              })}
              fill="none"
              key={`bg:${segment.startAngle}-${segment.endAngle}`}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="12"
            />
          ))}

          <path
            d={describeArc({
              x: 60,
              y: 60,
              radius: 40,
              startAngle: 0,
              endAngle: rawScore * 1.8,
            })}
            fill="none"
            stroke={activeSegment.color}
            strokeLinecap="round"
            strokeWidth="12"
          />
        </g>
      </svg>
      <span className="-mt-2 font-medium text-black text-sm leading-none">
        {Math.round(rawScore)}
      </span>
    </div>
  );
};

export default ScoreGauge;
