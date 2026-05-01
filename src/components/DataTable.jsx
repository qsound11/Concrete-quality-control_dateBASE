import React from 'react';

export default function DataTable({ data, onDataChange, onAddRow, onRemoveRow, specimensPerGroup = 3 }) {
  const handleChange = (id, field, value) => {
    if (value !== '' && isNaN(value)) return;
    onDataChange(id, field, value);
  };

  const handleExport = () => {
    const xHeaders = Array.from({ length: specimensPerGroup }, (_, i) => `X${i + 1}`).join(',');
    const header = `組別,取樣日期,試體編號,${xHeaders},平均X,全距 Ri,強度(3組)移動平均,全距(10組)移動平均`;
    const rows = data.map((row, index) => [
      index + 1,
      row.date,
      row.specimenId,
      ...Array.from({ length: specimensPerGroup }, (_, i) => row[`x${i + 1}`] || 0),
      row.avg,
      row.ri,
      row.movingAvg3 !== null ? row.movingAvg3 : '',
      row.movingRi10 !== null ? row.movingRi10 : ''
    ].join(','));
    const csv = [header, ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '混凝土品質管制数據.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-panel table-container">
      <h2 style={{ marginBottom: '1rem' }}>試驗數據紀錄表</h2>
      <table>
        <thead>
          <tr>
            <th rowSpan="2">組別</th>
            <th rowSpan="2">取樣日期</th>
            <th rowSpan="2">試體編號</th>
            <th colSpan={specimensPerGroup}>28天抗壓強度 (kgf/cm²)</th>
            <th colSpan="2">試驗值</th>
            <th colSpan="2">移動平均值</th>
          </tr>
          <tr>
            {Array.from({ length: specimensPerGroup }, (_, i) => (
              <th key={i}>X<sub>{i + 1}</sub></th>
            ))}
            <th>平均 X</th>
            <th>全距 Ri</th>
            <th>強度(3組)</th>
            <th>全距(10組)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.id}>
              <td style={{ fontWeight: 600 }}>{index + 1}</td>
              <td>
                <input 
                  type="text" 
                  className="cell-input"
                  value={row.date || ''} 
                  onChange={(e) => handleChange(row.id, 'date', e.target.value)}
                />
              </td>
              <td>
                <input 
                  type="text" 
                  className="cell-input"
                  value={row.specimenId || ''} 
                  onChange={(e) => handleChange(row.id, 'specimenId', e.target.value)}
                />
              </td>
              {Array.from({ length: specimensPerGroup }, (_, i) => (
                <td key={i}>
                  <input 
                    type="number" 
                    className="cell-input"
                    value={row[`x${i + 1}`] || 0} 
                    onChange={(e) => handleChange(row.id, `x${i + 1}`, e.target.value)}
                  />
                </td>
              ))}
              <td style={{ fontWeight: 600 }}>{row.avg}</td>
              <td style={{ fontWeight: 600 }}>{row.ri}</td>
              <td>{row.movingAvg3 !== null ? row.movingAvg3 : '-'}</td>
              <td>{row.movingRi10 !== null ? row.movingRi10 : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
        <button onClick={handleExport} style={{
          background: 'var(--accent-blue)', color: 'white', border: 'none',
          padding: '0.35rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
        }}>
          ↓ 輸出數據 (CSV)
        </button>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={onRemoveRow} style={{
            background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)',
            padding: '0.35rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
          }}>
            － 減少數據
          </button>
          <button onClick={onAddRow} style={{
            background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)',
            padding: '0.35rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
          }}>
            ＋ 增加數據
          </button>
        </div>
      </div>
    </div>
  );
}
