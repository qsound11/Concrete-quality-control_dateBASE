import React from 'react';

export default function EvaluationSummary({ summary, aciEval, compliance, fc_prime }) {
  const getBadgeClass = (level) => {
    switch (level) {
      case 'Excellent': return 'badge excellent';
      case 'Very Good': return 'badge very-good';
      case 'Good': return 'badge good';
      case 'Fair': return 'badge fair';
      case 'Poor': return 'badge poor';
      default: return 'badge';
    }
  };

  return (
    <div className="glass-panel">
      <h2>製程能力與品質管控</h2>
      <div className="summary-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="summary-card">
          <h3>
            <span>標準偏差 S</span>
            <span className={getBadgeClass(aciEval.s_level)}>{aciEval.s_level}</span>
          </h3>
          <div className="summary-value">{summary.s} <span style={{ fontSize: '1rem', fontWeight: 'normal' }}>kgf/cm²</span></div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>依據 ACI214 評估等級</div>
        </div>

        <div className="summary-card">
          <h3>
            <span>變異係數 V1</span>
            <span className={getBadgeClass(aciEval.v1_level)}>{aciEval.v1_level}</span>
          </h3>
          <div className="summary-value">{summary.v1}%</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>組內標準偏差變異係數 (R / {summary.d2} / X)</div>
        </div>

        <div className="summary-card">
          <h3>平均強度 X</h3>
          <div className="summary-value">{summary.x_bar} <span style={{ fontSize: '1rem', fontWeight: 'normal' }}>kgf/cm²</span></div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>試驗總數 n={summary.n}</div>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 600 }}>是否符合第03310結構用混凝土個別強度 ≥ f'c - 35 規範？</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              標準值: {fc_prime - 35} kgf/cm²
              {(!compliance.isIndividualPassed && compliance.individualFailures.length > 0) &&
                <div style={{ color: 'var(--accent-red)', marginTop: '4px' }}>
                  不合格組別: {compliance.individualFailures.map(f => f.specimenId).join(', ')}
                </div>
              }
            </div>
          </div>
          <span className={`badge ${compliance.isIndividualPassed ? 'pass' : 'fail'}`}>
            {compliance.isIndividualPassed ? '■ 合格' : '■ 不合格'}
          </span>
        </div>

        <div className="summary-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 600 }}>是否符合第03310結構用混凝土3組強度移動平均皆 ≥ f'c 規範？</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              標準值: {fc_prime} kgf/cm²
              {(!compliance.isMovingAvgPassed && compliance.movingAvgFailures.length > 0) &&
                <div style={{ color: 'var(--accent-red)', marginTop: '4px' }}>
                  不合格點數: {compliance.movingAvgFailures.length} 點
                </div>
              }
            </div>
          </div>
          <span className={`badge ${compliance.isMovingAvgPassed ? 'pass' : 'fail'}`}>
            {compliance.isMovingAvgPassed ? '■ 合格' : '■ 不合格'}
          </span>
        </div>
      </div>
    </div>
  );
}
