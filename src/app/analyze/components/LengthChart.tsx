'use client';

interface LengthChartProps {
  data: {
    average: number;
    min: number;
    max: number;
    distribution: number[];
  };
}

export default function LengthChart({ data }: LengthChartProps) {
  if (!data || !data.distribution || data.distribution.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-400">
        데이터가 없습니다
      </div>
    );
  }

  const { distribution, average, min, max } = data;

  // 차트 영역 설정
  const svgWidth = 400;
  const svgHeight = 220;
  const margin = { top: 15, right: 20, bottom: 40, left: 45 };
  const chartWidth = svgWidth - margin.left - margin.right;
  const chartHeight = svgHeight - margin.top - margin.bottom;

  // 스케일 계산
  const maxValue = Math.max(...distribution);
  const barCount = distribution.length;

  // 바 너비 계산 (간격 포함)
  const barGap = Math.max(1, Math.min(4, chartWidth / barCount * 0.2));
  const barWidth = Math.max(
    2,
    Math.min(30, (chartWidth - barGap * (barCount - 1)) / barCount)
  );
  const totalBarsWidth = barWidth * barCount + barGap * (barCount - 1);
  const offsetX = (chartWidth - totalBarsWidth) / 2;

  // Y축 눈금 계산 (최대값을 기준으로 적절한 간격 설정)
  const yTickCount = 4;
  const yTickStep = Math.ceil(maxValue / yTickCount);
  const yMax = yTickStep * yTickCount;
  const yTicks = Array.from({ length: yTickCount + 1 }, (_, i) => i * yTickStep);

  // X축 레이블 표시 간격 (바가 많을 때 겹침 방지)
  const xLabelInterval = barCount > 20 ? Math.ceil(barCount / 10) : barCount > 10 ? 2 : 1;

  // 평균선의 Y좌표
  const averageY = chartHeight - (average / yMax) * chartHeight;

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        문장 길이 분포
      </h3>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-56 w-full"
          role="img"
          aria-label={`문장 길이 분포 차트: 평균 ${average}어절, 최소 ${min}어절, 최대 ${max}어절`}
        >
          <g transform={`translate(${margin.left}, ${margin.top})`}>
            {/* 격자선 */}
            {yTicks.map((tick) => {
              const y = chartHeight - (tick / yMax) * chartHeight;
              return (
                <line
                  key={`grid-${tick}`}
                  x1={0}
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="#f0f0f0"
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Y축 눈금 레이블 */}
            {yTicks.map((tick) => {
              const y = chartHeight - (tick / yMax) * chartHeight;
              return (
                <text
                  key={`ytick-${tick}`}
                  x={-8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-gray-500 text-[10px]"
                >
                  {tick}
                </text>
              );
            })}

            {/* Y축 라벨 */}
            <text
              x={-35}
              y={chartHeight / 2}
              textAnchor="middle"
              transform={`rotate(-90, -35, ${chartHeight / 2})`}
              className="fill-gray-500 text-[10px]"
            >
              어절 수
            </text>

            {/* 바 차트 */}
            {distribution.map((wordCount, index) => {
              const barHeight = (wordCount / yMax) * chartHeight;
              const x = offsetX + index * (barWidth + barGap);
              const y = chartHeight - barHeight;

              return (
                <g key={`bar-${index}`}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={Math.min(3, barWidth / 2)}
                    fill="#3b82f6"
                    className="transition-opacity hover:opacity-80"
                  >
                    <title>{`문장 ${index + 1}: ${wordCount}어절`}</title>
                  </rect>

                  {/* X축 레이블 */}
                  {(index + 1) % xLabelInterval === 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight + 14}
                      textAnchor="middle"
                      className="fill-gray-500 text-[9px]"
                    >
                      {index + 1}
                    </text>
                  )}
                </g>
              );
            })}

            {/* X축 라벨 */}
            <text
              x={chartWidth / 2}
              y={chartHeight + 30}
              textAnchor="middle"
              className="fill-gray-500 text-[10px]"
            >
              문장 번호
            </text>

            {/* 평균 참조선 */}
            <line
              x1={0}
              y1={averageY}
              x2={chartWidth}
              y2={averageY}
              stroke="#ef4444"
              strokeWidth={1.5}
              strokeDasharray="5 5"
            />
            <text
              x={chartWidth + 2}
              y={averageY + 4}
              className="fill-red-500 text-[9px]"
            >
              평균 {average}
            </text>

            {/* X축 기준선 */}
            <line
              x1={0}
              y1={chartHeight}
              x2={chartWidth}
              y2={chartHeight}
              stroke="#e5e7eb"
              strokeWidth={1}
            />
          </g>
        </svg>
      </div>

      {/* 통계 요약 */}
      <div className="mt-4 flex justify-center gap-6">
        <div className="text-center">
          <p className="text-xs text-gray-500">평균</p>
          <p className="text-sm font-semibold text-gray-900">
            {average}어절
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500">최소</p>
          <p className="text-sm font-semibold text-gray-900">
            {min}어절
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500">최대</p>
          <p className="text-sm font-semibold text-gray-900">
            {max}어절
          </p>
        </div>
      </div>
    </div>
  );
}
