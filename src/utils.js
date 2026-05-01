export const getD2 = (n) => {
  const table = {
    2: 1.128,
    3: 1.693,
    4: 2.059,
    5: 2.326,
    6: 2.534
  };
  return table[n] || 1.693;
};


export function calculateRowStats(row, targetN = 3) {
  const values = [];
  for (let i = 1; i <= targetN; i++) {
    const v = Number(row[`x${i}`]);
    if (!isNaN(v) && v > 0) {
      values.push(v);
    }
  }
  
  const n = values.length;
  if (n === 0) return { avg: 0, ri: 0, n: 0 };
  
  const avg = Math.round(values.reduce((sum, v) => sum + v, 0) / n);
  const ri = Math.max(...values) - Math.min(...values);
  return { avg, ri, n };
}

export function processData(data, targetN = 3) {
  let processed = [];
  let totalSpecimens = 0;
  let rowsWithSpecimens = 0;
  let sumAvg = 0;
  let sumRi = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const { avg, ri, n } = calculateRowStats(row, targetN);
    
    if (n > 0) {
      totalSpecimens += n;
      rowsWithSpecimens++;
    }
    
    sumAvg += avg;
    sumRi += ri;

    // Moving average of strength (3 tests)
    let movingAvg3 = null;
    if (i >= 2) {
      movingAvg3 = Math.round((processed[i - 2].avg + processed[i - 1].avg + avg) / 3);
    }

    // Moving average of Range (10 tests)
    let movingRi10 = null;
    if (i >= 9) {
      let sumR10 = ri;
      for (let j = 1; j < 10; j++) {
        sumR10 += processed[i - j].ri;
      }
      movingRi10 = Number((sumR10 / 10).toFixed(1));
    }

    processed.push({
      ...row,
      avg,
      ri,
      movingAvg3,
      movingRi10
    });
  }

  const n = data.length;
  const x_bar = n > 0 ? sumAvg / n : 0;
  const r_bar = n > 0 ? sumRi / n : 0;

  let sumSq = 0;
  for (let i = 0; i < n; i++) {
    sumSq += Math.pow(processed[i].avg - x_bar, 2);
  }
  const s = n > 1 ? Math.sqrt(sumSq / (n - 1)) : 0;

  const groupN = targetN;
  const d2 = getD2(groupN);
  
  const v1 = x_bar > 0 ? (r_bar / d2) / x_bar * 100 : 0;

  return {
    rows: processed,
    summary: {
      n,
      x_bar: Number(x_bar.toFixed(2)),
      r_bar: Number(r_bar.toFixed(2)),
      s: Number(s.toFixed(2)),
      v1: Number(v1.toFixed(2)),
      groupN,
      d2
    }
  };
}

export function getACIEvaluation(s, v1, isLaboratory = false) {
  let s_level = '';
  let v1_level = '';

  if (!isLaboratory) {
    // Field test, fc' <= 350
    if (s < 28) s_level = 'Excellent';
    else if (s <= 35) s_level = 'Very Good';
    else if (s <= 42) s_level = 'Good';
    else if (s <= 49) s_level = 'Fair';
    else s_level = 'Poor';

    if (v1 < 3.0) v1_level = 'Excellent';
    else if (v1 <= 4.0) v1_level = 'Very Good';
    else if (v1 <= 5.0) v1_level = 'Good';
    else if (v1 <= 6.0) v1_level = 'Fair';
    else v1_level = 'Poor';
  } else {
    // Laboratory test, fc' <= 350
    if (s < 14) s_level = 'Excellent';
    else if (s <= 18) s_level = 'Very Good';
    else if (s <= 21) s_level = 'Good';
    else if (s <= 25) s_level = 'Fair';
    else s_level = 'Poor';

    if (v1 < 2.0) v1_level = 'Excellent';
    else if (v1 <= 3.0) v1_level = 'Very Good';
    else if (v1 <= 4.0) v1_level = 'Good';
    else if (v1 <= 5.0) v1_level = 'Fair';
    else v1_level = 'Poor';
  }

  return { s_level, v1_level };
}

export function checkCompliance(processedData, fc_prime) {
  // 1. Individual test >= fc' - 35
  const individualFailures = processedData.filter(d => d.avg < (fc_prime - 35));
  const isIndividualPassed = individualFailures.length === 0;

  // 2. 3-test moving average >= fc'
  const movingAvgFailures = processedData.filter(d => d.movingAvg3 !== null && d.movingAvg3 < fc_prime);
  const isMovingAvgPassed = movingAvgFailures.length === 0;

  return {
    isIndividualPassed,
    individualFailures,
    isMovingAvgPassed,
    movingAvgFailures
  };
}
