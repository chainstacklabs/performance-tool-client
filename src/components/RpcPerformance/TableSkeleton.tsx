const ROW_H = 68;
const HEADER_H = 44;

interface ColSpec {
  w: number;
  hh: number;
  dh: number;
  dw: string;
  center?: boolean;
}

// Same column widths as the <colgroup> in ProviderMetricsTable, so nothing moves
// when the table replaces the skeleton. Every chain has three region columns.
const COLS: ColSpec[] = [
  { w: 160, hh: 10, dh: 12, dw: '75%' },
  { w: 80,  hh: 10, dh: 12, dw: '65%' },
  { w: 130, hh: 10, dh: 12, dw: '65%' },
  { w: 220, hh: 10, dh: 8,  dw: '80%' },
  { w: 140, hh: 10, dh: 24, dw: '100%' },
  { w: 80,  hh: 10, dh: 12, dw: '65%', center: true },
  { w: 80,  hh: 10, dh: 12, dw: '65%', center: true },
  { w: 80,  hh: 10, dh: 12, dw: '65%', center: true },
];

const Bar = ({ h, w }: { h: number | string; w: number | string }) => (
  <div className="rounded-sm bg-white/[0.07] shrink-0" style={{ height: h, width: w }} />
);

function Row({ isHeader, delay, lastRow }: { isHeader?: boolean; delay?: number; lastRow?: boolean }) {
  return (
    <div
      className={`flex items-center ${isHeader ? '' : 'animate-skeletonPulse'} ${
        isHeader ? 'border-b border-panel-border' : lastRow ? '' : 'border-b border-panel-row'
      }`}
      style={{ height: isHeader ? HEADER_H : ROW_H, animationDelay: delay != null ? `${delay}s` : undefined }}
    >
      {COLS.map((col, i) => (
        // Grow in proportion to width, the way a fixed-layout table fills its row.
        <div key={i} className={`flex px-4 ${col.center ? 'justify-center' : ''}`} style={{ flex: `${col.w} 0 ${col.w}px` }}>
          <Bar h={isHeader ? col.hh : col.dh} w={isHeader ? '55%' : col.dw} />
        </div>
      ))}
    </div>
  );
}

export default function TableSkeleton({ rowCount }: { rowCount: number }) {
  return (
    <div className="bg-panel border border-panel-border rounded-[10px] overflow-hidden">
      <Row isHeader />
      {Array.from({ length: rowCount }).map((_, i) => (
        <Row key={i} delay={i * 0.1} lastRow={i === rowCount - 1} />
      ))}
    </div>
  );
}
