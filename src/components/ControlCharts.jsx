import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Dot
} from 'recharts';

// Custom dot to highlight failures
const CustomDot = (props) => {
  const { cx, cy, value, payload, threshold, dataKey } = props;

  if (value === null || value === undefined) return null;

  const isFailure = value < threshold;

  return (
    <Dot
      cx={cx}
      cy={cy}
      r={isFailure ? 6 : 4}
      stroke={isFailure ? "#ef4444" : "var(--text-primary)"}
      strokeWidth={2}
      fill={isFailure ? "#ef4444" : "var(--text-primary)"}
    />
  );
};

export default function ControlCharts({ data, fc_prime, fcr_prime, x_bar }) {
  const chartData = data.map((d, i) => ({
    ...d,
    index: i + 1
  }));

  // Calculate V1 reference lines for the Range chart (V1 = R / d2 / X * 100) -> R = V1 * X * d2 / 100
  const d2 = 1.693;
  const v1_5 = Number((5 * x_bar * d2 / 100).toFixed(1));
  const v1_4 = Number((4 * x_bar * d2 / 100).toFixed(1));
  const v1_3 = Number((3 * x_bar * d2 / 100).toFixed(1));

  const yAxisDomain = [0, 400]; // Adjust as needed based on data
  const yAxisRangeDomain = [0, 40];

  return (
    <div className="glass-panel">
      <h2>混凝土抗壓強度管制圖</h2>

      {/* 1. 個別強度試驗控制圖 */}
      <div style={{ marginBottom: '3rem' }}>
        <div className="chart-header">
          <h3 style={{ fontSize: '1.2rem', marginBottom: 0 }}>個別強度試驗控制圖</h3>
          <div className="chart-legend">
            <div className="legend-item"><div className="legend-color" style={{ background: 'var(--text-primary)' }}></div>試驗抗壓強度值</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#f472b6' }}></div>fcr'={fcr_prime}</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#10b981' }}></div>fc'={fc_prime}</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#ef4444' }}></div>fc'-35={fc_prime - 35}</div>
          </div>
        </div>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="index" stroke="var(--text-secondary)" />
              <YAxis domain={yAxisDomain} stroke="var(--text-secondary)" label={{ value: '抗壓強度 (kgf/cm²)', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)' } }} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
              <ReferenceLine y={fcr_prime} stroke="#f472b6" strokeDasharray="3 3" />
              <ReferenceLine y={fc_prime} stroke="#10b981" strokeDasharray="3 3" />
              <ReferenceLine y={fc_prime - 35} stroke="#ef4444" strokeDasharray="3 3" />
              <Line
                type="linear"
                dataKey="avg"
                name="試驗抗壓強度值"
                stroke="var(--text-primary)"
                strokeWidth={2}
                dot={<CustomDot threshold={fc_prime - 35} />}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          說明: 個別強度皆 {">"} fc' - 35 符合第03310結構用混凝土施工規範 (紅點代表低於標準)。
        </div>
      </div>

      {/* 2. 強度(3組)移動平均控制圖 */}
      <div style={{ marginBottom: '3rem' }}>
        <div className="chart-header">
          <h3 style={{ fontSize: '1.2rem', marginBottom: 0 }}>強度(3組)移動平均控制圖</h3>
          <div className="chart-legend">
            <div className="legend-item"><div className="legend-color" style={{ background: 'var(--text-primary)' }}></div>連續3組平均</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#f472b6' }}></div>fcr'={fcr_prime}</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#10b981' }}></div>fc'={fc_prime}</div>
          </div>
        </div>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="index" stroke="var(--text-secondary)" />
              <YAxis domain={yAxisDomain} stroke="var(--text-secondary)" label={{ value: '抗壓強度 (kgf/cm²)', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)' } }} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
              <ReferenceLine y={fcr_prime} stroke="#f472b6" strokeDasharray="3 3" />
              <ReferenceLine y={fc_prime} stroke="#10b981" strokeDasharray="3 3" />
              <Line
                type="linear"
                dataKey="movingAvg3"
                name="連續3組平均"
                stroke="var(--text-primary)"
                strokeWidth={2}
                connectNulls
                dot={<CustomDot threshold={fc_prime} />}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          說明: 強度(3組)移動平均皆 {">"} fc' 符合第03310結構用混凝土施工規範 (紅點代表低於標準)。
        </div>
      </div>

      {/* 3. 全距(10組)移動平均控制圖 */}
      <div>
        <div className="chart-header">
          <h3 style={{ fontSize: '1.2rem', marginBottom: 0 }}>全距(10組)移動平均控制圖</h3>
          <div className="chart-legend">
            <div className="legend-item"><div className="legend-color" style={{ background: 'var(--text-primary)' }}></div>R10平均值</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#10b981' }}></div>V1=5%</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#3b82f6' }}></div>V1=4%</div>
            <div className="legend-item"><div className="legend-color" style={{ background: '#ef4444' }}></div>V1=3%</div>
          </div>
        </div>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="index" stroke="var(--text-secondary)" />
              <YAxis domain={yAxisRangeDomain} stroke="var(--text-secondary)" label={{ value: '全距 (kgf/cm²)', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)' } }} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
              <ReferenceLine y={v1_5} stroke="#10b981" strokeDasharray="3 3" />
              <ReferenceLine y={v1_4} stroke="#3b82f6" strokeDasharray="3 3" />
              <ReferenceLine y={v1_3} stroke="#ef4444" strokeDasharray="3 3" />
              <Line
                type="linear"
                dataKey="movingRi10"
                name="R10平均值"
                stroke="var(--text-primary)"
                strokeWidth={2}
                connectNulls
                dot={{ r: 4, fill: "var(--text-primary)" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          說明: 全距移動平均若在上方正常水平以內隨機變化，代表製程穩定。
        </div>
      </div>
    </div>
  );
}
