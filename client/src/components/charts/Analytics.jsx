import {
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { colors, risks } from "../ui/Common";

// The API sends days as "MM-DD".
const day = (value) => {
  const [m, d] = value.split("-").map(Number);
  return new Date(2000, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};
const axis = {
  stroke: "none",
  tick: { fill: "#828c99", fontSize: 11, fontFamily: "Geist Mono Variable" },
};

export function totals(data) {
  return risks.map((name, i) => ({
    name,
    fill: colors[i],
    value: data.distribution.find((r) => r._id === name)?.count || 0,
  }));
}
export function Metrics({ data, admin }) {
  const numbers = totals(data);
  const items = [
    ["Total scans", numbers.reduce((s, v) => s + v.value, 0)],
    ...numbers.map((v) => [v.name, v.value, v.fill]),
    ...(admin
      ? [
          ["Registered users", data.users],
          ["Active users", data.active],
        ]
      : []),
  ];
  return (
    <dl className="metrics">
      {items.map(([name, value, fill]) => (
        <div key={name}>
          <dt>
            {fill && <i className="dot" style={{ background: fill }} />}
            {name}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Trend({ title, data }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <p>Last 7 days, UTC</p>
      <div className="h-56 mt-4">
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ right: 20, top: 8 }}>
            <CartesianGrid stroke="#e4ebf514" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={day}
              minTickGap={16}
              {...axis}
            />
            <YAxis allowDecimals={false} width={28} {...axis} />
            <Tooltip
              labelFormatter={day}
              contentStyle={{
                background: "#1b2026",
                border: "1px solid #e4ebf526",
                borderRadius: 8,
              }}
              itemStyle={{ color: "#edf0f4" }}
            />
            <Area
              name="Count"
              animationDuration={400}
              type="monotone"
              dataKey="count"
              stroke="#9ecbff"
              strokeWidth={2}
              fill="#9ecbff"
              fillOpacity={0.08}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
export function Distribution({ data }) {
  const values = totals(data);
  const total = values.reduce((s, v) => s + v.value, 0);
  return (
    <section className="panel stack">
      <h2>Threat distribution</h2>
      {total ? (
        <>
          <div className="share" aria-hidden="true">
            {values.map((v) => (
              <i key={v.name} style={{ flex: v.value, background: v.fill }} />
            ))}
          </div>
          <ul className="legend">
            {values.map((v) => (
              <li key={v.name}>
                <i className="dot" style={{ background: v.fill }} />
                {v.name}
                <b>{Math.round((v.value / total) * 100)}%</b>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Scan a URL to see your distribution.</p>
      )}
    </section>
  );
}
