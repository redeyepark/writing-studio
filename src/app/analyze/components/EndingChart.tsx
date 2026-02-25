'use client';

interface EndingChartProps {
  data: {
    dominant: string;
    distribution: Record<string, number>;
    consistency: number;
  };
}

// 도넛 차트 색상 팔레트
const COLORS = [
  '#3b82f6', // blue-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#84cc16', // lime-500
];

/**
 * SVG 도넛 차트의 각 세그먼트를 arc path로 그린다.
 * stroke-dasharray/offset 기법 대신 path 기반으로 정확한 세그먼트를 생성한다.
 */
function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  // 각도를 라디안으로 변환 (12시 방향을 0도로 시작)
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;

  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);

  // 호가 180도 이상이면 large-arc-flag를 1로 설정
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
}

export default function EndingChart({ data }: EndingChartProps) {
  if (!data || !data.distribution) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-400">
        데이터가 없습니다
      </div>
    );
  }

  const chartData = Object.entries(data.distribution).map(
    ([name, value]) => ({
      name,
      value: Math.round(value * 100),
    })
  );

  const total = chartData.reduce((sum, item) => sum + item.value, 0);
  const consistencyPercent = Math.round(data.consistency * 100);

  // 도넛 차트 파라미터
  const cx = 100;
  const cy = 90;
  const outerRadius = 75;
  const innerRadius = 50;
  const gapAngle = 2; // 세그먼트 사이 간격(도)

  // 각 세그먼트의 시작/끝 각도를 계산
  let currentAngle = 0;
  const segments = chartData.map((item, index) => {
    const sweepAngle = total > 0 ? (item.value / total) * 360 : 0;
    const startAngle = currentAngle + gapAngle / 2;
    const endAngle = currentAngle + sweepAngle - gapAngle / 2;
    currentAngle += sweepAngle;

    return {
      ...item,
      startAngle,
      endAngle,
      color: COLORS[index % COLORS.length],
    };
  });

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        종결어미 패턴
      </h3>
      <div className="flex flex-col items-center">
        {/* SVG 도넛 차트 */}
        <div className="relative">
          <svg
            viewBox="0 0 200 180"
            className="h-48 w-48"
            role="img"
            aria-label={`종결어미 분포 차트: 주요 패턴 ${data.dominant}`}
          >
            {segments.map((seg, index) => {
              // 세그먼트가 너무 작으면 건너뛴다
              if (seg.endAngle - seg.startAngle < 1) return null;

              return (
                <path
                  key={`segment-${index}`}
                  d={describeArc(cx, cy, (outerRadius + innerRadius) / 2, seg.startAngle, seg.endAngle)}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={outerRadius - innerRadius}
                  strokeLinecap="butt"
                />
              );
            })}

            {/* 내부 원 (도넛 구멍) */}
            <circle cx={cx} cy={cy} r={innerRadius - 2} fill="white" />

            {/* 중앙 텍스트 */}
            <text
              x={cx}
              y={cy - 6}
              textAnchor="middle"
              className="fill-gray-500 text-[9px]"
            >
              주요 패턴
            </text>
            <text
              x={cx}
              y={cy + 10}
              textAnchor="middle"
              className="fill-gray-900 text-[11px] font-bold"
            >
              {data.dominant}
            </text>
          </svg>
        </div>

        {/* 범례 */}
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
          {segments.map((seg, index) => (
            <div key={`legend-${index}`} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-xs text-gray-600">
                {seg.name} ({seg.value}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 통일성 표시 */}
      <div className="mt-4 text-center">
        <span className="text-sm text-gray-600">통일성: </span>
        <span
          className={`text-sm font-semibold ${
            consistencyPercent >= 80
              ? 'text-green-600'
              : consistencyPercent >= 50
                ? 'text-yellow-600'
                : 'text-red-600'
          }`}
        >
          {consistencyPercent}%
        </span>
      </div>
    </div>
  );
}
