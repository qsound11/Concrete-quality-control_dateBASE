import React, { useState, useMemo, useEffect, useRef } from 'react';
import './index.css';
import { INITIAL_DATA } from './data';
import { processData, getACIEvaluation, checkCompliance } from './utils';
import DataTable from './components/DataTable';
import EvaluationSummary from './components/EvaluationSummary';
import ControlCharts from './components/ControlCharts';
import ProjectManager from './components/ProjectManager';
import { db, ensureDefaultProject, getProjectRecords, updateProject, updateAllRecords, getAllProjects } from './db';

const THEMES = [
  { id: 'dark',  label: '深色', colors: ['#0f172a', '#3b82f6', '#a78bfa'] },
  { id: 'light', label: '亮色', colors: ['#f1f5f9', '#2563eb', '#7c3aed'] },
  { id: 'warm',  label: '暖色', colors: ['#18181b', '#f59e0b', '#f97316'] },
];

function App() {
  const [data, setData] = useState(INITIAL_DATA);
  const [fcPrime, setFcPrime] = useState(175);
  const [fcrPrime, setFcrPrime] = useState(228);
  const [supervisor, setSupervisor] = useState('○○○技術顧問股份有限公司');
  const [contractor, setContractor] = useState('○○營造股份有限公司');
  const [theme, setTheme] = useState('dark');
  const [specimensPerGroup, setSpecimensPerGroup] = useState(3);
  
  // Database states
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const isInitialMount = useRef(true);

  // Load projects list and initial project
  useEffect(() => {
    const initDB = async () => {
      const pid = await ensureDefaultProject();
      setCurrentProjectId(pid);
      const allProjects = await getAllProjects();
      setProjects(allProjects);
    };
    initDB();
  }, []);

  // Load data when project changes
  useEffect(() => {
    if (!currentProjectId) return;

    const loadProjectData = async () => {
      setIsLoading(true);
      const project = await db.projects.get(currentProjectId);
      if (project) {
        setSupervisor(project.supervisor);
        setContractor(project.contractor);
        setFcPrime(project.fcPrime);
        setFcrPrime(project.fcrPrime);
        setSpecimensPerGroup(project.specimensPerGroup || 3);
        
        const records = await getProjectRecords(currentProjectId);
        if (records.length > 0) {
          setData(records);
        } else {
          setData(INITIAL_DATA);
        }
      }
      setIsLoading(false);
    };
    loadProjectData();
  }, [currentProjectId]);

  // Auto-save logic
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (!currentProjectId || isLoading) return;

    const timer = setTimeout(async () => {
      // Save project settings
      await updateProject(currentProjectId, {
        supervisor,
        contractor,
        fcPrime,
        fcrPrime,
        specimensPerGroup
      });
      // Save records
      await updateAllRecords(currentProjectId, data);
      
      // Refresh projects list to update "lastModified" sorting if needed
      const allProjects = await getAllProjects();
      setProjects(allProjects);
    }, 1000); // 1s debounce

    return () => clearTimeout(timer);
  }, [data, fcPrime, fcrPrime, supervisor, contractor, specimensPerGroup, currentProjectId, isLoading]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleDataChange = (id, field, value) => {
    setData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          return { ...row, [field]: field.startsWith('x') ? Number(value) : value };
        }
        return row;
      })
    );
  };

  const handleAddRow = () => {
    setData(prev => [
      ...prev,
      { id: Date.now(), date: '', specimenId: '', x1: 0, x2: 0, x3: 0, x4: 0, x5: 0, x6: 0 }
    ]);
  };

  const handleRemoveRow = () => {
    setData(prev => {
      if (prev.length <= 1) return prev; 
      return prev.slice(0, -1);
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
        
        let startIndex = 0;
        if (lines[0].includes('date') || lines[0].includes('日期') || lines[0].includes('x1')) {
          startIndex = 1;
        }

        const newData = [];
        for (let i = startIndex; i < lines.length; i++) {
          const cols = lines[i].split(',').map(s => s.trim());
          if (cols.length >= 3) {
            const row = {
              id: Date.now() + i,
              date: cols[0],
              specimenId: cols[1]
            };
            // Map remaining columns to x1, x2, x3...
            for (let j = 2; j < cols.length; j++) {
              row[`x${j - 1}`] = Number(cols[j]) || 0;
            }
            // Ensure at least x1 to x6 exist to prevent undefined issues
            for (let j = 1; j <= 6; j++) {
              if (row[`x${j}`] === undefined) row[`x${j}`] = 0;
            }
            newData.push(row);
          }
        }
        
        if (newData.length > 0) {
          setData(newData);
          // Force immediate save for file upload
          if (currentProjectId) {
            await updateAllRecords(currentProjectId, newData);
          }
        } else {
          alert('解析 CSV 失敗，請確認格式（以逗號分隔）是否為：日期,試體編號,X1,X2,X3[,X4]');
        }
      } catch (err) {
        alert('讀取檔案發生錯誤');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const printDocument = () => {
    window.print();
  };

  const { rows: processedData, summary } = useMemo(() => processData(data, specimensPerGroup), [data, specimensPerGroup]);
  const aciEval = useMemo(() => getACIEvaluation(summary.s, summary.v1, false), [summary]);
  const compliance = useMemo(() => checkCompliance(processedData, fcPrime), [processedData, fcPrime]);

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>載入資料庫中...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1>混凝土品質管制統計分析</h1>
        <div className="no-print" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', gap: '0.4rem', background: 'var(--bg-tertiary)', padding: '0.3rem', borderRadius: '8px' }}>
            {THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                title={t.label}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  padding: '0.3rem 0.7rem', borderRadius: '6px', border: 'none',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                  background: theme === t.id ? 'var(--bg-secondary)' : 'transparent',
                  color: theme === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: theme === t.id ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                <span style={{ display: 'flex', gap: '2px' }}>
                  {t.colors.map((c, i) => (
                    <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }} />
                  ))}
                </span>
                {t.label}
              </button>
            ))}
          </div>

          <label style={{
            background: 'var(--accent-green)', color: 'white', border: 'none', 
            padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, display: 'inline-block'
          }}>
            讀取數據 (CSV)
            <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
          <button onClick={printDocument} style={{
            background: 'var(--accent-blue)', color: 'white', border: 'none', 
            padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
          }}>
            列印報表
          </button>
        </div>
      </div>

      <ProjectManager 
        projects={projects} 
        currentProjectId={currentProjectId} 
        onSwitch={(id) => setCurrentProjectId(id)}
        onRefresh={async () => {
          const p = await getAllProjects();
          setProjects(p);
        }}
      />

      <div className="glass-panel no-print">
        <div className="header-inputs">
          <div className="input-group">
            <label>監造單位</label>
            <input type="text" value={supervisor} onChange={(e) => setSupervisor(e.target.value)} />
          </div>
          <div className="input-group">
            <label>承攬商</label>
            <input type="text" value={contractor} onChange={(e) => setContractor(e.target.value)} />
          </div>
          <div className="input-group">
            <label>設計強度 fc' (kgf/cm²)</label>
            <input type="number" value={fcPrime} onChange={(e) => setFcPrime(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <label>目標強度 fcr' (kgf/cm²)</label>
            <input type="number" value={fcrPrime} onChange={(e) => setFcrPrime(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <label>每組試體數量 (n)</label>
            <select 
              value={specimensPerGroup} 
              onChange={(e) => setSpecimensPerGroup(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '0.6rem',
                borderRadius: '6px',
                background: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                fontSize: '0.95rem'
              }}
            >
              {[2, 3, 4, 5, 6].map(n => (
                <option key={n} value={n}>{n} 個</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div style={{ display: 'none' }} className="print-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>監造單位: {supervisor}</div>
          <div>承攬商: {contractor}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>設計強度 fc' = {fcPrime} kgf/cm²</div>
          <div>目標強度 fcr' = {fcrPrime} kgf/cm²</div>
        </div>
      </div>

      <DataTable 
        data={processedData} 
        onDataChange={handleDataChange} 
        onAddRow={handleAddRow}
        onRemoveRow={handleRemoveRow}
        specimensPerGroup={specimensPerGroup}
      />
      
      <EvaluationSummary 
        summary={summary} 
        aciEval={aciEval} 
        compliance={compliance} 
        fc_prime={fcPrime} 
      />

      <ControlCharts 
        data={processedData} 
        fc_prime={fcPrime} 
        fcr_prime={fcrPrime} 
        x_bar={summary.x_bar}
        d2={summary.d2} 
      />
      
    </div>
  );
}

export default App;

