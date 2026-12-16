'use client';
import { ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, Tooltip, ReferenceArea, ReferenceLine, CartesianGrid } from 'recharts';

const fmtDay = (t) => new Date(t).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });

/** Price chart with weekend windows (Fri 16:00 → Mon 09:30 ET) shaded pink. */
export default function PriceChart({ data, weekends, perp, close }) {
  if (!data?.length) return <div className="skeleton" style={{ height: 260 }} />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid stroke="rgba(17,17,17,.08)" vertical={false} />
        {weekends.map(([a, b]) => (
          <ReferenceArea key={a} x1={a} x2={b} fill="#F59BD0" fillOpacity={0.45} stroke="none" ifOverflow="extendDomain" />
        ))}
        <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={fmtDay} tick={{ fontSize: 10, fontFamily: 'var(--font-mono)' }} minTickGap={30} />
        <YAxis domain={['auto', 'auto']} width={52} tick={{ fontSize: 10, fontFamily: 'var(--font-mono)' }} tickFormatter={(v) => `$${v.toFixed(0)}`} />
        <Tooltip
          labelFormatter={(t) => new Date(t).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', timeZoneName: 'short' })}
          formatter={(v, n) => [`$${Number(v).toFixed(2)}`, n]}
          contentStyle={{ border: '2px solid #111', borderRadius: 10, fontFamily: 'var(--font-mono)', fontSize: 12 }}
        />
        {Number.isFinite(close) && <ReferenceLine y={close} stroke="#111" strokeDasharray="4 4" label={{ value: 'Fri close', fontSize: 10, position: 'insideTopLeft' }} />}
        {Number.isFinite(perp) && <ReferenceLine y={perp} stroke="#4CD000" strokeWidth={2} label={{ value: 'Perp now', fontSize: 10, position: 'insideBottomLeft' }} />}
        <Line type="monotone" dataKey="price" name="Tokenized" stroke="#111" strokeWidth={2} dot={false} isAnimationActive />
        <Line type="monotone" dataKey="sol" name="Solana token" stroke="#9945FF" strokeWidth={1.5} dot={false} connectNulls />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
