import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET =
  process.env.NEXGG_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Salted scrypt digest for verifying the default admin passcode on the server without storing plaintext secrets
const DEFAULT_ADMIN_SALT = '9e7a4b2c1d8f603a5b4e2c1a9f8d7e6b';
const DEFAULT_ADMIN_HASH =
  '581f83d92ad52611de1eb77e335f12cc089f65e59347aed26564f17660f738492709cf018c5544dcf119aa53fef9aac79e20bada09e3abdb1648caab128240cf';

const activeTokens = new Map<string, number>();

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminToken(): {token: string; expiresAt: number} {
  const nonce = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + 1000 * 60 * 60 * 8;
  const payload = `${nonce}.${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  const token = `${payload}.${sig}`;
  activeTokens.set(token, expiresAt);
  return {token, expiresAt};
}

function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expiresAt = activeTokens.get(token);
  if (!expiresAt || Date.now() > expiresAt) {
    activeTokens.delete(token);
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  return timingSafeMatch(parts[2], expectedSig);
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/admin/status', (_req, res) => {
    const configured = Boolean((process.env.NEXGG_ADMIN_PASSWORD || '').trim());
    res.json({configured: true, mode: configured ? 'env' : 'default'});
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({error: 'Informe a senha de acesso.'});
      return;
    }

    const envPassword = (process.env.NEXGG_ADMIN_PASSWORD || '').trim();

    if (envPassword.length > 0) {
      if (!timingSafeMatch(passcode, envPassword)) {
        res.status(401).json({error: 'Senha inválida.'});
        return;
      }
      const session = issueAdminToken();
      res.json({ok: true, token: session.token, expiresAt: session.expiresAt});
      return;
    }

    const computed = hashPasscode(passcode, DEFAULT_ADMIN_SALT);
    if (!timingSafeMatch(computed, DEFAULT_ADMIN_HASH)) {
      res.status(401).json({error: 'Senha inválida.'});
      return;
    }

    const session = issueAdminToken();
    res.json({ok: true, token: session.token, expiresAt: session.expiresAt});
  });

  app.get('/api/admin/verify', (req, res) => {
    res.json({authenticated: verifyAdminToken(req.headers.authorization)});
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      activeTokens.delete(authHeader.slice(7).trim());
    }
    res.json({ok: true});
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      base: '/',
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : undefined,
        ws: disableHmr ? false : undefined,
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) return next();
          const patched = result.code.replace(
            /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
            'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });'
          );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.send(patched);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/nexgg-app', express.static(distDir));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXGG server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
