-- MinIO Configuration în Database
-- Run după ce MinIO e instalat pe VPS

-- Switch provider la S3 (MinIO e S3-compatible)
UPDATE system_settings SET value='s3' WHERE key='storage.provider';

-- MinIO S3 settings
INSERT INTO system_settings (key, value) VALUES 
  ('storage.s3.endpoint', 'http://cloud.juicybay.com:9000'),
  ('storage.s3.region', 'us-east-1'),
  ('storage.s3.bucket', 'videos'),
  ('storage.s3.accessKeyId', 'velled'),
  ('storage.s3.secretAccessKey', 'Velled2025SecurePass')
ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value;

-- Verify settings
SELECT key, 
  CASE 
    WHEN key LIKE '%password%' OR key LIKE '%secret%' THEN '***HIDDEN***'
    ELSE value 
  END as value 
FROM system_settings 
WHERE key LIKE 'storage.%' 
ORDER BY key;
