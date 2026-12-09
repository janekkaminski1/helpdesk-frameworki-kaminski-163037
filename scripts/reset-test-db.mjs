// Usuwa testową bazę przed każdym uruchomieniem testów, żeby startowały od czystego stanu.
import fs from 'node:fs';
import path from 'node:path';

const dbPath = path.resolve(process.env.DATABASE_PATH || './data/test.db');

// Zabezpieczenie: skrypt nigdy nie usunie bazy roboczej (helpdesk.db)
if (!path.basename(dbPath).includes('test')) {
  console.error(`Odmowa: ${dbPath} nie wygląda na testową bazę (nazwa musi zawierać "test").`);
  process.exit(1);
}

for (const suffix of ['', '-wal', '-shm']) {
  fs.rmSync(dbPath + suffix, { force: true });
}
console.log(`Testowa baza wyczyszczona: ${dbPath}`);
