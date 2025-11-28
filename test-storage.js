// Quick test to verify storage config
const { exec } = require('child_process');

exec('docker compose exec backend node -e "' +
  "const {DataSource} = require('typeorm'); " +
  "const ds = new DataSource({type:'postgres',host:'postgres',port:5432,username:'postgres',password:'postgres_dev_password',database:'adult_tube_dev'}); " +
  "ds.initialize().then(async () => { " +
    "console.log('=== DB STORAGE CONFIG ==='); " +
    "const res = await ds.query(\\\"SELECT key, value FROM system_settings WHERE key LIKE 'storage.%'  ORDER BY key\\\"); " +
    "res.forEach(r => console.log(r.key + ' = ' + r.value)); " +
    "await ds.destroy(); " +
  "});" +
'"', (error, stdout, stderr) => {
  if (error) {
    console.error(`Error: ${error}`);
    return;
  }
  console.log(stdout);
});
