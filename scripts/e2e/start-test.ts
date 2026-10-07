import 'dotenv/config';
import { spawn } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const backendDirectory = fileURLToPath(new URL('../../', import.meta.url));
const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? process.env.ComSpec ?? 'cmd.exe' : 'npm';

const postgresUrl = process.env.E2E_POST_DATABASE_URL;
const mongoUrl = process.env.E2E_MONGO_DATABASE_URL;

if (!postgresUrl || !mongoUrl) {
  throw new Error(
    'E2E_POST_DATABASE_URL and E2E_MONGO_DATABASE_URL must be set in the backend .env file.',
  );
}

function runNpm(args: string[], env: NodeJS.ProcessEnv): Promise<number> {
  return new Promise((resolve, reject) => {
    const commandArgs = isWindows ? ['/d', '/s', '/c', `npm ${args.join(' ')}`] : args;
    const child = spawn(npmCommand, commandArgs, {
      cwd: backendDirectory,
      env,
      stdio: 'inherit',
    });

    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (signal) {
        reject(new Error(`npm ${args.join(' ')} exited from signal ${signal}`));
        return;
      }

      resolve(code ?? 1);
    });
  });
}

const seedExitCode = await runNpm(['run', 'seed:e2e'], process.env);
if (seedExitCode !== 0) {
  process.exitCode = seedExitCode;
} else {
  console.log('TC-06 and TC-07 data is ready. Starting the backend with the test databases.');

  const backendExitCode = await runNpm(
    ['run', 'start:dev'],
    {
      ...process.env,
      POST_DATABASE_URL: postgresUrl,
      MONGO_DATABASE_URL: mongoUrl,
    },
  );

  process.exitCode = backendExitCode;
}