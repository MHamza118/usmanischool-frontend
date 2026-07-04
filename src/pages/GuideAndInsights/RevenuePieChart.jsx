const RevenuePieChart = () => {
  const data = [
    { label: "Publisher", value: 40, color: "#ffffff", textColor: "#1e293b" },
    { label: "iPause Platform", value: 35, color: "#c8d8e8", textColor: "#1e293b" },
    { label: "iVPP Creative", value: 15, color: "#a0b8cc", textColor: "#1e293b" },
    { label: "Ad Agency", value: 10, color: "#d8e4ec", textColor: "#1e293b" },
  ];

  const total = 100;
  const cx = 130, cy = 130, r = 110;
  let cumulative = 0;

  const slices = data.map((d) => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += d.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = d.value > 50 ? 1 : 0;
    const midAngle = startAngle + (endAngle - startAngle) / 2;
    const lx = cx + r * 0.62 * Math.cos(midAngle);
    const ly = cy + r * 0.62 * Math.sin(midAngle);
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`, lx, ly };
  });

  return (
    <svg width="260" height="250" viewBox="0 0 260 260">
      <defs>
        <filter id="rev-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#00000033" />
        </filter>
      </defs>
      {slices.map((s, i) => (
        <g key={i}>
          <path d={s.path} fill={s.color} stroke="#888" strokeWidth="1.5" filter="url(#rev-shadow)" />
          <text x={s.lx} y={s.ly - 5} textAnchor="middle" fontSize="8" fontWeight="600" fill={s.textColor}>{s.label}</text>
          <text x={s.lx} y={s.ly + 8} textAnchor="middle" fontSize="11" fontWeight="800" fill={s.textColor}>{s.value}%</text>
        </g>
      ))}
    </svg>
  );
};

export default RevenuePieChart;
