import Dexie from 'dexie';

export const db = new Dexie('ConcreteQCDB');

// Define database schema
db.version(1).stores({
  projects: '++id, name, lastModified',
  records: '++id, projectId, date, specimenId'
});

// Helper to get all projects
export async function getAllProjects() {
  return await db.projects.orderBy('lastModified').reverse().toArray();
}

// Helper to get records for a project
export async function getProjectRecords(projectId) {
  return await db.records.where('projectId').equals(projectId).toArray();
}

// Helper to create a new project
export async function createProject(name, details = {}) {
  const id = await db.projects.add({
    name,
    supervisor: details.supervisor || '○○○技術顧問股份有限公司',
    contractor: details.contractor || '○○營造股份有限公司',
    fcPrime: details.fcPrime || 175,
    fcrPrime: details.fcrPrime || 228,
    lastModified: Date.now()
  });
  return id;
}

// Helper to update project details
export async function updateProject(id, details) {
  await db.projects.update(id, {
    ...details,
    lastModified: Date.now()
  });
}

// Helper to save/update record
export async function saveRecord(projectId, record) {
  const { id, ...data } = record;
  if (typeof id === 'number' && id < 1000000000000) { // Simple check for auto-increment vs Date.now IDs from old logic
    // If it's a new record from our system, it might have a temporary ID or no ID
    await db.records.update(id, data);
  } else {
    // If it's from Date.now() or new, we might want to re-insert or use add
    // Let's force add if it's not a valid Dexie ID yet
    await db.records.add({ ...data, projectId });
  }
}

// Bulk update records for a project
export async function updateAllRecords(projectId, records) {
  // Simple strategy: Clear old records for this project and re-insert 
  // (Efficient enough for small-medium scale QC data)
  await db.records.where('projectId').equals(projectId).delete();
  const recordsWithProjectId = records.map(({ id, ...rest }) => ({
    ...rest,
    projectId
  }));
  await db.records.bulkAdd(recordsWithProjectId);
}

// Initialize with a default project if none exists
export async function ensureDefaultProject() {
  const count = await db.projects.count();
  if (count === 0) {
    return await createProject('預設專案');
  }
  const latest = await db.projects.orderBy('lastModified').reverse().first();
  return latest.id;
}
