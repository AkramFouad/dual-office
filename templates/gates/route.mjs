// Lightweight, deterministic, read-only task router for Dual-Office v4.0.0.
// Importing it as a library never reads stdin, executes files, or mutates state.
import {
  existsSync,
  lstatSync,
  openSync,
  closeSync,
  readSync,
  opendirSync,
  realpathSync,
} from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MODES = Object.freeze(['lite', 'standard', 'deep', 'dual-lite', 'dual-full']);
const MODE_RANK = new Map(MODES.map((m, i) => [m, i]));

const KNOWN_SKILLS = Object.freeze([
  'dual-office-adopt-existing',
  'dual-office-bootstrap',
  'dual-office-design-contract',
  'dual-office-live-ux-audit',
  'dual-office-model-orchestration',
  'dual-office-phase-gate',
]);



const MAX_STDIN_BYTES = 1024 * 1024;
const MAX_SCAN_DEPTH = 3;
const MAX_SCAN_ENTRIES = 500;
const MAX_SCAN_DIRS = 120;
const MAX_MANIFEST_BYTES = 64 * 1024;

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  'coverage',
  '__pycache__',
  '.venv',
  'venv',
  'target',
  'vendor',
  '.cache',
  '.proof',
  'out',
  '.aws',
  '.ssh',
  '.gnupg',
]);

const SECRET_NAME_RE = /^(?:\.env(?:\..*)?|\.npmrc|\.pypirc|\.netrc|id_rsa.*|id_ed25519.*|.*\.(?:pem|key|p12|pfx|jks|kdbx)|.*(?:secret|secrets|credential|credentials|password|passwords|token|tokens).*)$/i;

const MANIFEST_FILES = new Set([
  'package.json',
  'pyproject.toml',
  'requirements.txt',
  'cargo.toml',
  'go.mod',
  'composer.json',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'gemfile',
  'package.swift',
]);

const PROFILE_KEYS = new Set([
  'size',
  'existing',
  'domain',
  'hasDualOffice',
  'hasUi',
  'hasApi',
  'hasDb',
  'hasAuth',
  'hasFinance',
  'hasTests',
  'hasCi',
  'hasMigrations',
  'bilingual',
  'layers',
]);

const VALID_SIZES = new Set(['unknown', 'empty', 'small', 'medium', 'large']);
const UNSAFE_OBJ_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
const AR_DIACRITICS_RE = /[\u0640\u064B-\u065F\u0670]/g;

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function maxMode(a, b) {
  return (MODE_RANK.get(a) ?? 0) >= (MODE_RANK.get(b) ?? 0) ? a : b;
}

function normalizeBase(text) {
  return text
    .normalize('NFKC')
    .replace(INVISIBLE_RE, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeEn(text) {
  return normalizeBase(text).toLowerCase();
}

function normalizeAr(text) {
  return normalizeBase(text)
    .toLowerCase()
    .replace(/[،؛]/g, ' ')
    .replace(AR_DIACRITICS_RE, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

// Arabic-safe word boundary matching (optional single prefix + definite article).
function arPattern(terms) {
  const joined = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(
    `(?:^|[\\s.,;:!?؟()\\[\\]{}"'\\/\\\\-])(?:[وفبلك])?(?:ال|لل)?(?:${joined})(?=$|[\\s.,;:!?؟()\\[\\]{}"'\\/\\\\-])`,
    'i',
  );
}

function enPattern(source) {
  return new RegExp(source, 'i');
}

function readSmallFileUtf8(filePath) {
  let fd;
  try {
    const st = lstatSync(filePath);
    if (!st.isFile() || st.size > MAX_MANIFEST_BYTES) return null;
    fd = openSync(filePath, 'r');
    const buf = Buffer.alloc(Math.min(st.size, MAX_MANIFEST_BYTES));
    const read = readSync(fd, buf, 0, buf.length, 0);
    return buf.subarray(0, read).toString('utf8').replace(/^\uFEFF/, '');
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {
        // Ignore close errors on read-only handles.
      }
    }
  }
}

function inspectPackageJson(filePath, flags) {
  const raw = readSmallFileUtf8(filePath);
  if (!raw) return;
  let pkg;
  try {
    pkg = JSON.parse(raw);
  } catch {
    return;
  }
  if (!isPlainObject(pkg)) return;
  if (Array.isArray(pkg.workspaces) && pkg.workspaces.length > 0) {
    flags.monorepo = true;
  } else if (isPlainObject(pkg.workspaces) && Array.isArray(pkg.workspaces.packages) && pkg.workspaces.packages.length > 0) {
    flags.monorepo = true;
  }
  const depNames = new Set();
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
    const bag = pkg[field];
    if (isPlainObject(bag)) {
      for (const k of Object.keys(bag)) depNames.add(k.toLowerCase());
    }
  }
  for (const dep of depNames) {
    if (/^(?:react|react-dom|vue|svelte|@angular\/core|next|nuxt|astro|solid-js|tailwindcss|vite)$/.test(dep)) {
      flags.hasUi = true;
    }
    if (/^(?:express|fastify|koa|hono|@nestjs\/core|graphql|apollo-server|@trpc\/server)$/.test(dep)) {
      flags.hasApi = true;
    }
    if (/^(?:prisma|@prisma\/client|drizzle-orm|typeorm|sequelize|mongoose|pg|mysql2|better-sqlite3|sqlite3|knex)$/.test(dep)) {
      flags.hasDb = true;
    }
    if (/^(?:passport|jsonwebtoken|bcrypt|bcryptjs|argon2|next-auth|@auth\/core|lucia|jose|helmet|express-rate-limit)$/.test(dep)) {
      flags.hasAuth = true;
    }
    if (/^(?:stripe|@stripe\/stripe-js|paypal|paddle|braintree|decimal\.js|bignumber\.js|dinero\.js)$/.test(dep)) {
      flags.hasFinance = true;
    }
    if (/^(?:playwright|@playwright\/test|cypress|vitest|jest|mocha|supertest)$/.test(dep)) {
      flags.hasTests = true;
    }
  }
}

function classifyNameTokens(lowerName, flags, isDir) {
  if (isDir) {
    if (/^(?:ui|frontend|web|client|components|pages|views|styles|theme|layouts)$/.test(lowerName)) flags.hasUi = true;
    if (/^(?:api|server|backend|routes|controllers|handlers|endpoints|graphql|grpc)$/.test(lowerName)) flags.hasApi = true;
    if (/^(?:db|database|prisma|drizzle|models|entities|repositories|schema)$/.test(lowerName)) flags.hasDb = true;
    if (/^(?:migrations?|alembic|flyway|liquibase)$/.test(lowerName)) {
      flags.hasMigrations = true;
      flags.hasDb = true;
    }
    if (/^(?:auth|authentication|authorization|rbac|abac|acl|iam|permissions?|roles?|oauth|oidc|security|guards?)$/.test(lowerName)) {
      flags.hasAuth = true;
    }
    if (/^(?:payroll|billing|payments?|invoices?|ledger|accounting|finance|financial|tax|taxes|erp)$/.test(lowerName)) {
      flags.hasFinance = true;
    }
    if (/^(?:test|tests|__tests__|spec|e2e|cypress|playwright)$/.test(lowerName)) flags.hasTests = true;
    if (/^workflows$/.test(lowerName)) flags.hasCi = true;
    return;
  }

  if (/\.(?:tsx|jsx|vue|svelte|css|scss|sass|less|html)$/.test(lowerName)) flags.hasUi = true;
  if (/\.(?:sql|prisma)$/.test(lowerName)) flags.hasDb = true;
  if (/\.(?:test|spec)\.[a-z0-9]+$/.test(lowerName) || /_test\.[a-z0-9]+$/.test(lowerName)) flags.hasTests = true;
  if (/^(?:\.gitlab-ci\.yml|jenkinsfile|azure-pipelines\.yml)$/.test(lowerName)) flags.hasCi = true;
  if (/^(?:charter|decisions_log)\.md$/.test(lowerName)) flags.governanceDocs += 1;
  if (/^agents\.md$/.test(lowerName)) flags.hasAgentsMd = true;
  if (/^readme(?:\.[a-z0-9-]+)?\.md$/.test(lowerName)) flags.readmeCount += 1;
  if (/readme\.ar\.md$/.test(lowerName)) flags.bilingual = true;
  if (/\.(?:js|mjs|cjs|ts|tsx|jsx|py|go|rs|java|kt|cs|rb|php|swift|sql|vue|svelte)$/.test(lowerName)) {
    flags.codeFiles += 1;
  }
  if (/^(?:schema\.prisma|.*\.migration\..*)$/.test(lowerName)) {
    flags.hasMigrations = true;
    flags.hasDb = true;
  }
  // Documentation files (e.g. SECURITY.md, evidence-ledger-sample.md) should not skew project domain sizing.
  if (/\.(?:md|txt|rst|adoc)$/.test(lowerName)) return;
  const tokens = lowerName.split(/[._-]/);
  for (const t of tokens) {
    if (/^(?:auth|rbac|abac|acl|iam|permissions?|oauth|oidc|jwt|security)$/.test(t)) flags.hasAuth = true;
    if (/^(?:payroll|billing|payments?|invoices?|ledger|accounting|finance|financial|erp)$/.test(t)) flags.hasFinance = true;
    if (/^(?:migration|migrations)$/.test(t)) flags.hasMigrations = true;
  }
}

function inspectProject(cwd) {
  const profile = {
    size: 'unknown',
    existing: false,
    domain: 'general',
    hasDualOffice: false,
    hasUi: false,
    hasApi: false,
    hasDb: false,
    hasAuth: false,
    hasFinance: false,
    hasTests: false,
    hasCi: false,
    hasMigrations: false,
    bilingual: false,
    layers: 0,
    manifests: [],
    entryCount: 0,
    truncated: false,
  };

  if (typeof cwd !== 'string' || !cwd.trim() || !isAbsolute(cwd) || dirname(cwd) === cwd) {
    return { profile, note: 'Skipped project sizing: cwd is missing or not an absolute path.' };
  }

  let rootStat;
  try {
    rootStat = lstatSync(cwd);
  } catch {
    return { profile, note: 'Skipped project sizing: cwd does not exist or is unreadable.' };
  }
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    return { profile, note: 'Skipped project sizing: cwd is not a regular directory (symlinks not followed).' };
  }

  const flags = {
    hasUi: false,
    hasApi: false,
    hasDb: false,
    hasAuth: false,
    hasFinance: false,
    hasTests: false,
    hasCi: false,
    hasMigrations: false,
    bilingual: false,
    monorepo: false,
    governanceDocs: 0,
    hasAgentsMd: false,
    readmeCount: 0,
    codeFiles: 0,
  };
  const manifests = [];
  let entryCount = 0;
  let dirCount = 0;
  let truncated = false;

  const queue = [{ dir: cwd, depth: 0 }];
  while (queue.length > 0) {
    const { dir, depth } = queue.shift();
    if (dirCount >= MAX_SCAN_DIRS) {
      truncated = true;
      break;
    }
    dirCount += 1;

    const entries = [];
    try {
      const handle = opendirSync(dir);
      try {
        let item;
        while ((item = handle.readSync())) {
          if (entries.length + entryCount >= MAX_SCAN_ENTRIES) { truncated = true; break; }
          entries.push(item);
        }
      } finally { handle.closeSync(); }
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (entryCount >= MAX_SCAN_ENTRIES) {
        truncated = true;
        break;
      }
      entryCount += 1;

      const name = entry.name;
      const lower = name.toLowerCase();

      // Never follow symlinks or touch secret files/directories.
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(lower) || SECRET_NAME_RE.test(lower)) continue;
        classifyNameTokens(lower, flags, true);
        if (depth < MAX_SCAN_DEPTH) {
          queue.push({ dir: join(dir, name), depth: depth + 1 });
        } else {
          truncated = true;
        }
        continue;
      }

      if (!entry.isFile()) continue;
      if (SECRET_NAME_RE.test(lower)) continue;

      if (MANIFEST_FILES.has(lower) || /\.(?:sln|csproj)$/.test(lower)) {
        if (manifests.length < 20) manifests.push(lower);
        if (lower === 'package.json') {
          inspectPackageJson(join(dir, name), flags);
        }
      }
      classifyNameTokens(lower, flags, false);
    }
    if (truncated && entryCount >= MAX_SCAN_ENTRIES) break;
  }

  const layers = [
    flags.hasUi,
    flags.hasApi,
    flags.hasDb,
    flags.hasAuth,
    flags.hasTests,
    flags.hasCi,
  ].filter(Boolean).length;

  const existing = flags.codeFiles >= 3 || manifests.length > 0 || flags.governanceDocs >= 2;
  const hasDualOffice = flags.governanceDocs >= 2 || (flags.hasAgentsMd && flags.governanceDocs >= 1);

  let size = 'empty';
  if (entryCount === 0 || (!existing && flags.readmeCount === 0)) {
    size = entryCount === 0 ? 'empty' : 'small';
  } else if (
    flags.monorepo ||
    manifests.length >= 4 ||
    entryCount >= 120 ||
    (flags.hasMigrations && flags.hasApi && flags.hasUi)
  ) {
    size = 'large';
  } else if (entryCount >= 25 || manifests.length >= 2 || layers >= 3) {
    size = 'medium';
  } else {
    size = 'small';
  }

  let domain = 'general';
  if (flags.hasFinance && flags.hasMigrations) domain = 'erp';
  else if (flags.hasFinance) domain = 'finance';
  else if (flags.hasUi && flags.hasApi) domain = 'web';
  else if (flags.hasApi) domain = 'api';
  else if (flags.hasUi) domain = 'ui';

  Object.assign(profile, {
    size,
    existing,
    domain,
    hasDualOffice,
    hasUi: flags.hasUi,
    hasApi: flags.hasApi,
    hasDb: flags.hasDb,
    hasAuth: flags.hasAuth,
    hasFinance: flags.hasFinance,
    hasTests: flags.hasTests,
    hasCi: flags.hasCi,
    hasMigrations: flags.hasMigrations,
    bilingual: flags.bilingual || flags.readmeCount >= 2,
    layers,
    manifests: [...new Set(manifests)].sort(),
    entryCount,
    truncated,
  });

  return { profile, note: null };
}

function applyProfileOverride(base, override, reasons) {
  if (override === undefined || override === null) return base;
  if (!isPlainObject(override)) {
    reasons.push('Ignored invalid profile override (expected a plain object).');
    return base;
  }
  const merged = { ...base };
  const ignored = [];
  for (const key of Object.keys(override)) {
    if (UNSAFE_OBJ_KEYS.has(key) || !PROFILE_KEYS.has(key)) {
      ignored.push(key);
      continue;
    }
    const val = override[key];
    if (key === 'size') {
      if (typeof val === 'string' && VALID_SIZES.has(val.toLowerCase())) {
        merged.size = val.toLowerCase();
      } else {
        ignored.push(key);
      }
    } else if (key === 'domain') {
      if (typeof val === 'string' && /^[a-z0-9_-]{1,32}$/i.test(val.trim())) {
        merged.domain = val.trim().toLowerCase();
      } else {
        ignored.push(key);
      }
    } else if (key === 'layers') {
      if (Number.isInteger(val) && val >= 0 && val <= 20) {
        merged.layers = val;
      } else {
        ignored.push(key);
      }
    } else if (typeof val === 'boolean') {
      merged[key] = val;
    } else {
      ignored.push(key);
    }
  }
  if (ignored.length > 0) {
    reasons.push(`Ignored disallowed or invalid profile override keys: ${ignored.sort().join(', ')}.`);
  }
  return merged;
}

const PATH_FINANCE_TOKENS = /^(?:payroll|salary|salaries|wage|wages|compensation|billing|payment|payments|payout|payouts|invoice|invoices|ledger|accounting|finance|financial|tax|taxes|treasury|refund|refunds|checkout|settlement|commission|journal|gl)$/;
const PATH_MIGRATION_TOKENS = /^(?:migration|migrations|alembic|flyway|liquibase|backfill|tfstate)$/;
const PATH_AUTH_TOKENS = /^(?:auth|authentication|authorization|permission|permissions|rbac|abac|acl|iam|role|roles|oauth|oidc|saml|sso|jwt|session|sessions|login|logout|password|passwords|mfa|2fa|totp|otp|security|crypto|encrypt|decrypt|csrf|cors|csp|rls|policy|policies|guard|guards|secret|secrets|token|tokens|credentials|tenant|tenants)$/;
const PATH_UI_TOKENS = /^(?:ui|frontend|web|client|components|pages|views|styles|theme|design|layouts)$/;
const PATH_API_TOKENS = /^(?:api|server|backend|routes|route|controllers|controller|handlers|endpoints|graphql|grpc|rpc|services)$/;
const PATH_DB_TOKENS = /^(?:db|database|models|entities|repositories|schema|prisma|drizzle|migrations?)$/;
const PATH_TEST_TOKENS = /^(?:test|tests|__tests__|spec|e2e|cypress|playwright)$/;

function analyzePaths(changed) {
  const result = {
    validCount: 0,
    allDocsOnly: false,
    docOnlyCount: 0,
    minMode: null,
    layers: new Set(),
    flags: {
      finance: false,
      migration: false,
      auth: false,
      boundary: false,
      ciOrInfra: false,
      design: false,
    },
    reasons: [],
  };

  if (changed === undefined || changed === null) return result;
  if (!Array.isArray(changed)) {
    result.minMode = 'dual-lite';
    result.flags.boundary = true;
    result.reasons.push('Upgraded to dual-lite: changed field is not an array.');
    return result;
  }
  if (changed.length === 0) return result;

  for (const rawPath of changed) {
    if (typeof rawPath !== 'string' || !rawPath.trim()) {
      result.flags.boundary = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'dual-lite');
      result.reasons.push('Upgraded to dual-lite: changed contains an empty or non-string path.');
      continue;
    }

    const cleanedRaw = normalizeBase(rawPath).replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+/g, '/');
    const cleaned = cleanedRaw;
    const lower = cleaned.toLowerCase();
    result.validCount += 1;

    // Detect path traversal or absolute paths.
    if (
      isAbsolute(rawPath) ||
      /^[a-z]:\//i.test(cleaned) ||
      lower.startsWith('/') ||
      lower.split('/').includes('..') ||
      rawPath.includes('\0')
    ) {
      result.flags.boundary = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'dual-lite');
      result.reasons.push(`Path boundary risk detected in changed path: "${cleaned}".`);
      continue;
    }

    const rawSegments = cleanedRaw.split('/').filter(Boolean);
    const segments = rawSegments.map(s => s.toLowerCase());
    const baseName = segments[segments.length - 1] ?? '';
    const tokens = rawSegments.flatMap(seg =>
      seg
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .split(/[._-]/)
        .filter(Boolean),
    );
    const isMarkdownOrDoc =
      (/\.(?:md|txt|rst|adoc)$/.test(baseName) ||
        /^(?:readme|changelog|contributing|license|notice)(?:\.[a-z0-9-]+)?$/.test(baseName)) &&
      !/\.(?:sql|prisma|rules|env)$/.test(baseName);

    if (isMarkdownOrDoc) {
      result.docOnlyCount += 1;
    }

    // Secret / rules / guard files -> dual-lite minimum.
    if (
      SECRET_NAME_RE.test(baseName) ||
      /\.(?:rules)$/.test(baseName) ||
      lower.endsWith('templates/hooks/guard-command.mjs')
    ) {
      result.flags.auth = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'dual-lite');
      result.reasons.push(`Security/sensitive path "${cleaned}" upgrades risk to at least dual-lite.`);
    }

    // Finance / payroll paths -> dual-full.
    if (tokens.some(t => PATH_FINANCE_TOKENS.test(t))) {
      result.flags.finance = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'dual-full');
      result.reasons.push(`Finance/payroll path "${cleaned}" requires dual-full.`);
    }

    // Migration / production DB schema paths -> dual-full.
    const hasMigrationSignal =
      tokens.some(t => PATH_MIGRATION_TOKENS.test(t)) ||
      baseName === 'schema.prisma' ||
      baseName === 'schema.sql' ||
      (baseName.endsWith('.sql') && (tokens.some(t => PATH_DB_TOKENS.test(t)) || /\bprod/.test(lower))) ||
      (tokens.includes('prod') && (tokens.includes('db') || tokens.includes('database') || tokens.includes('infra') || tokens.includes('terraform')));
    if (hasMigrationSignal) {
      result.flags.migration = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'dual-full');
      result.reasons.push(`Database migration/schema path "${cleaned}" requires dual-full.`);
    }

    // Auth / access / security paths -> dual-lite minimum.
    if (tokens.some(t => PATH_AUTH_TOKENS.test(t))) {
      result.flags.auth = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'dual-lite');
      result.reasons.push(`Auth/access/security path "${cleaned}" upgrades risk to at least dual-lite.`);
    }

    // CI / infra / governance files -> deep minimum.
    if (
      lower.startsWith('.github/workflows/') ||
      /^(?:dockerfile|docker-compose.*|\.gitlab-ci\.yml|jenkinsfile|azure-pipelines\.yml)$/.test(baseName) ||
      segments.some(s => /^(?:k8s|kubernetes|helm|terraform)$/.test(s)) ||
      /^(?:agents|charter|decisions_log)\.md$/.test(baseName) ||
      lower.startsWith('templates/gates/')
    ) {
      result.flags.ciOrInfra = true;
      result.minMode = maxMode(result.minMode ?? 'lite', 'deep');
      result.reasons.push(`CI/infra/governance path "${cleaned}" upgrades risk to at least deep.`);
    }

    if (!isMarkdownOrDoc) {
      if (/\.(?:tsx|jsx|vue|svelte|css|scss|sass|less|html)$/.test(baseName) || tokens.some(t => PATH_UI_TOKENS.test(t))) {
        result.layers.add('ui');
      }
      if (tokens.some(t => PATH_API_TOKENS.test(t))) {
        result.layers.add('api');
      }
      if (/\.(?:sql|prisma)$/.test(baseName) || tokens.some(t => PATH_DB_TOKENS.test(t))) {
        result.layers.add('db');
      }
      if (/\.(?:test|spec)\.[a-z0-9]+$/.test(baseName) || /_test\.[a-z0-9]+$/.test(baseName) || tokens.some(t => PATH_TEST_TOKENS.test(t))) {
        result.layers.add('tests');
      }
    }
  }

  result.allDocsOnly = result.validCount > 0 && result.docOnlyCount === result.validCount && !result.flags.boundary && !result.flags.auth && !result.flags.finance && !result.flags.migration;

  const nonTestLayers = [...result.layers].filter(l => l !== 'tests');
  if (nonTestLayers.length >= 2) {
    result.minMode = maxMode(result.minMode ?? 'lite', 'deep');
    result.reasons.push(`Changed paths span multiple layers (${nonTestLayers.sort().join(', ')}) -> at least deep.`);
  } else if (result.validCount - result.docOnlyCount >= 6) {
    result.minMode = maxMode(result.minMode ?? 'lite', 'deep');
    result.reasons.push(`Changed paths touch ${result.validCount - result.docOnlyCount} non-doc files -> at least deep.`);
  }

  return result;
}

// Bilingual classifier patterns (English + normalized Arabic).
const RE_DUAL_FULL_MIGRATION_EN = enPattern('\\b(?:migrations?|migrate\\s+(?:db|database|prod|production|schema|table)|alter\\s+(?:[a-z0-9_]+\\s+){0,3}tables?|drop\\s+(?:[a-z0-9_]+\\s+){0,3}(?:tables?|columns?|databases?|db|schema)|truncate\\s+(?:[a-z0-9_]+\\s+){0,3}tables?|drizzle-kit\\s+push|prisma\\s+(?:db\\s+push|migrate)|alembic\\s+(?:upgrade|downgrade|revision)|flyway|liquibase|schema\\s+(?:change|update|migration|alter)|(?:prod|production|live)\\s+(?:db|database)\\s+(?:migration|change|update|alter|schema|fix|script|backfill)|applied\\s+migration|backfill\\s+(?:[a-z0-9_]+\\s+){0,2}(?:table|column|db|database|prod|production|records|rows))\\b');
const RE_DUAL_FULL_MIGRATION_AR = arPattern([
  'ترحيل قاعده',
  'ترحيل في قاعده',
  'ترحيل بيانات',
  'ترحيل جداول',
  'ترحيل انتاج',
  'ترحيل الانتاج',
  'ترحيل جدول',
  'ترحيل المخطط',
  'تحديث مخطط',
  'تعديل جدول',
  'حذف جدول',
  'حذف عمود',
  'حذف قاعده',
  'افراغ جدول',
  'مخطط قاعده البيانات',
  'قاعده بيانات الانتاج',
  'قاعده الانتاج',
  'قاعده البيانات الحيه',
  'هجره قاعده',
  'تحديث قاعده الانتاج',
  'ميجريشن',
  'مايجريشن',
]);

const RE_DUAL_FULL_DESTRUCTIVE_EN = enPattern('\\b(?:drop\\s+(?:[a-z0-9_]+\\s+){0,3}(?:databases?|tables?|schema)|truncate\\s+(?:[a-z0-9_]+\\s+){0,3}(?:tables?|db|database|records|rows|data|logs)|rm\\s+-rf|remove-item\\b.*-recurse|force[-\\s]push|git\\s+push\\s+--force|git\\s+reset\\s+--hard|rewrite\\s+history|history\\s+rewrite|key\\s+rotation|rotate\\s+(?:keys|secrets|credentials)|irreversible|destructive|(?:wipe|purge|destroy)\\s+(?:[a-z0-9_]+\\s+){0,3}(?:db|database|table|tables|prod|production|data|records|users|tenants|bucket|storage)|(?:delete|remove|erase)\\s+(?:all|prod|production|live|every|bulk|mass)\\s+(?:[a-z0-9_]+\\s+){0,2}(?:data|records|rows|users|customers|tenants|tables|files|backups|orders|invoices)|(?:bulk|mass)\\s+delete|delete\\s+(?:production|prod|live))\\b');
const RE_DUAL_FULL_DESTRUCTIVE_AR = arPattern([
  'حذف الكل',
  'حذف جميع',
  'حذف الانتاج',
  'حذف بيانات',
  'حذف البيانات',
  'حذف المستخدمين',
  'حذف السجلات',
  'مسح قاعده',
  'مسح البيانات',
  'تصفير قاعده',
  'تصفير البيانات',
  'تدمير',
  'مدمر',
  'مدمره',
  'غير قابل للتراجع',
  'لا يمكن التراجع',
  'دفع قسري',
  'اعاده تعيين قسري',
  'حذف جماعي',
  'ازاله نهائيه',
  'تدوير المفاتيح',
]);

const RE_DUAL_FULL_FINANCE_EN = enPattern('\\b(?:payroll|salar(?:y|ies)|wages?|compensation|tax\\s+(?:calc|calculation|rate|withholding|filing|engine|rule)|withholding|invoices?|invoicing|billing|payments?|payouts?|refunds?|chargebacks?|general\\s+ledger|ledger|accounting|journal\\s+entr(?:y|ies)|double[-\\s]entry|balance\\s+sheet|settlements?|bank\\s+transfer|wire\\s+transfer|iban|stripe|checkout|subscription\\s+billing|pricing\\s+engine|currency\\s+conversion|financial|finance|treasury|disbursement|escrow|commissions?|reconciliation)\\b|\\b(?:rounding|amount|money|price|pricing|fee|fees)\\b.*\\b(?:payroll|tax|salary|invoice|payment|billing|ledger|money|currency|cents|decimal)\\b|\\b(?:payroll|tax|salary|invoice|payment|billing|ledger|currency|cents|decimal)\\b.*\\b(?:rounding|amount|money|price|pricing|fee|fees)\\b');
const RE_DUAL_FULL_FINANCE_AR = arPattern([
  'رواتب',
  'راتب',
  'مسير رواتب',
  'كشف رواتب',
  'صرف رواتب',
  'اجور',
  'مستحقات ماليه',
  'ضرائب',
  'ضريبه',
  'فاتوره',
  'فواتير',
  'فوتره',
  'مدفوعات',
  'بوابه دفع',
  'عمليه دفع',
  'سداد',
  'استرداد مالي',
  'مرتجع مالي',
  'دفتر الاستاذ',
  'قيود محاسبيه',
  'قيد محاسبي',
  'محاسبه',
  'حسابات ماليه',
  'ماليه',
  'مالي',
  'تحويل بنكي',
  'رصيد',
  'ارصده',
  'تسويه ماليه',
  'عموله',
  'عمولات',
  'اموال',
  'تسعير',
]);

const RE_DUAL_FULL_RELEASE_OR_ISOLATION_EN = enPattern('\\b(?:tenant\\s+isolation|cross[-\\s]tenant|multi[-\\s]tenant\\s+(?:isolation|security|data|access|migration)|production\\s+(?:release|cutover|rollout)|go[-\\s]live)\\b');
const RE_DUAL_FULL_RELEASE_OR_ISOLATION_AR = arPattern([
  'عزل المستاجرين',
  'اصدار الانتاج',
  'اطلاق للانتاج',
  'اطلاق الانتاج',
]);

const RE_DUAL_LITE_AUTH_EN = enPattern('\\b(?:auth|authentication|authorization|rbac|abac|acl|iam|permissions?|roles?|privileges?|access\\s+control|login|logout|sign[-\\s]?in|sign[-\\s]?up|passwords?|passkeys?|mfa|2fa|totp|otp|sso|saml|oauth|oidc|jwt|sessions?|cookies?|csrf|xsrf|xss|sqli|sql\\s+injection|cors|csp|security|vulnerabilit(?:y|ies)|cve|exploit|encrypt(?:ion)?|decrypt(?:ion)?|hashing|bcrypt|argon2|crypto|certificates?|tls|ssl|firewall|rate\\s+limit(?:er|ing)?|webhook\\s+signature|api\\s+keys?|tokens?|secrets?|admin\\s+access|sudo|security\\s+rules|firestore\\s+rules|storage\\s+rules|rls|row[-\\s]level\\s+security|access\\s+policy)\\b');
const RE_DUAL_LITE_AUTH_AR = arPattern([
  'مصادقه',
  'تفويض',
  'تصريح',
  'صلاحيه',
  'صلاحيات',
  'صلاحيات الوصول',
  'ادوار',
  'دور المستخدم',
  'تحكم بالوصول',
  'تسجيل الدخول',
  'تسجيل الخروج',
  'كلمه المرور',
  'كلمه السر',
  'رمز التحقق',
  'التحقق الثنائي',
  'جلسه',
  'جلسات',
  'رمز دخول',
  'توكين',
  'امان',
  'حمايه',
  'ثغره',
  'ثغرات',
  'تشفير',
  'فك التشفير',
  'قواعد الامان',
  'قواعد الحمايه',
  'سياسه الوصول',
  'مفتاح سري',
  'مفاتيح سريه',
  'تامين',
]);

const RE_DEEP_EN = enPattern('\\b(?:cross[-\\s]layer|full[-\\s]?stack|end[-\\s]to[-\\s]end|architectur(?:e|al)|multi[-\\s]file|multiple\\s+(?:files|modules|layers|services)|refactor\\s+across|(?:api|backend)\\s+and\\s+(?:ui|frontend|db|database)|(?:ui|frontend)\\s+and\\s+(?:api|backend|db|database)|(?:db|database)\\s+and\\s+(?:api|backend|ui|frontend)|across\\s+(?:layers|frontend|backend|api|db|database|ui|services)|redesign|design\\s+system|design\\s+contract|app\\s+shell|internationalization|i18n|rtl\\s+(?:and|&)\\s+ltr|multi[-\\s]page|ci\\/cd|docker|kubernetes|k8s|terraform|deployment|deploy\\s+pipeline|infrastructure|caching\\s+layer|background\\s+job|message\\s+queue|websocket|real[-\\s]?time|public\\s+release|major\\s+upgrade|bootstrap\\s+dual[-\\s]office|adopt\\s+dual[-\\s]office|dual[-\\s]office)\\b');
const RE_DEEP_AR = arPattern([
  'عبر الطبقات',
  'متكامل',
  'واجهه وخلفيه',
  'الواجهه والخلفيه',
  'باك اند وفرونت اند',
  'قاعده بيانات وواجهه',
  'معماريه',
  'اعاده هيكله',
  'تحديث شامل',
  'نظام التصميم',
  'عقد التصميم',
  'اطلاق عام',
  'بنيه تحتيه',
  'تعدد الملفات',
  'عده ملفات',
  'عده وحدات',
  'دعم العربيه والانجليزيه',
  'تهيئه المكتب المزدوج',
  'تبني المكتب المزدوج',
  'المكتب المزدوج',
]);

const RE_QUESTION_START_EN = enPattern('^(?:what|why|how|where|when|who|which|can\\s+you\\s+explain|could\\s+you\\s+explain|explain|describe|tell\\s+me|summarize|compare|discuss|help\\s+me\\s+understand|walk\\s+me\\s+through|question:|q:|is\\s+(?:it|there|this)|does\\s+(?:this|it)|do\\s+we|are\\s+there|should\\s+we|what\\s+if)\\b');
const RE_QUESTION_START_AR = arPattern([
  'ما هو',
  'ما هي',
  'ما معني',
  'ما الفرق',
  'كيف يعمل',
  'كيف يمكن',
  'كيف',
  'لماذا',
  'اين',
  'متي',
  'اشرح',
  'وضح',
  'لخص',
  'قارن',
  'ناقش',
  'مناقشه',
  'سؤال',
  'اخبرني',
  'اي ملف',
  'هل يوجد',
  'هل يمكن ان تشرح',
]);

const RE_MUTATION_EN = enPattern('\\b(?:implement|fix|change|edit|update|add|create|delete|remove|drop|truncate|wipe|purge|destroy|run(?!\\s+(?:(?:a|an|the)\\s+)?(?:live\\s+|browser\\s+|ux\\s+|visual\\s+|accessibility\\s+|a11y\\s+|forensic\\s+|security\\s+|independent\\s+|phase[-\\s]?gate\\s+)*(?:audit|review|check|inspection|walkthrough))|execute|migrate|deploy|write|modify|refactor|rename|adjust|patch|apply|install|rotate|reset|push|build|redesign|upgrade|tweak|enable|disable|bypass|override|set\\s+up|setup|bootstrap|adopt|scaffold|onboard|enforce|replace|wire|integrate)\\b');
const RE_MUTATION_AR = arPattern([
  'عدل',
  'تعديل',
  'غير',
  'تغيير',
  'اضف',
  'اضافه',
  'اصلح',
  'اصلاح',
  'تصحيح',
  'احذف',
  'حذف',
  'امسح',
  'مسح',
  'نفذ',
  'تنفيذ',
  'شغل',
  'انقل',
  'رحل',
  'ترحيل',
  'طبق',
  'انشر',
  'نشر',
  'اكتب',
  'حدث',
  'تحديث',
  'انشئ',
  'انشاء',
  'اعد',
  'اعاده',
  'طور',
  'ابني',
  'بناء',
  'تهيئه',
  'اعداد',
  'تبني',
  'دمج',
]);

const RE_READONLY_AUDIT_EN = enPattern('\\b(?:audit|review|inspect|verify|re[-\\s]?verify|check|assess|evaluate)\\b');
const RE_READONLY_AUDIT_AR = arPattern(['تدقيق', 'مراجعه', 'فحص', 'تحقق', 'تقييم']);

const RE_TYPO_EN = enPattern('\\b(?:typos?|spelling|grammar|punctuation|misspell(?:ed|ing)|whitespace|trailing\\s+spaces?|wording|broken\\s+link)\\b');
const RE_TYPO_AR = arPattern(['املائيا', 'خطا املائي', 'اخطاء املائيه', 'املائي', 'املائيه', 'تصحيح املائي', 'غلطه املائيه', 'علامه ترقيم', 'مسافه زائده']);

const RE_DOCS_TARGET_EN = enPattern('\\b(?:readme(?:\\.ar)?(?:\\.md)?|changelog(?:\\.md)?|contributing(?:\\.md)?|license|notice|docs?|documentation|markdown|\\.md|comment|comments|docstring|jsdoc)\\b');
const RE_DOCS_TARGET_AR = arPattern(['ملف readme', 'ريديمي', 'ملف التوثيق', 'توثيق', 'تعليق برمجي', 'تعليقات']);

const RE_BOOTSTRAP_EN = enPattern('\\b(?:bootstrap|new\\s+project|from\\s+scratch|greenfield|scaffold\\s+(?:a\\s+)?(?:new|dual[-\\s]office)|initialize\\s+dual[-\\s]office|set\\s*up\\s+dual[-\\s]office)\\b');
const RE_BOOTSTRAP_AR = arPattern(['مشروع جديد', 'من الصفر', 'تهيئه مشروع', 'تهيئه المكتب المزدوج', 'اعداد المكتب المزدوج', 'تاسيس مشروع']);

const RE_ADOPT_EN = enPattern('\\b(?:adopt(?:\\s+existing)?|brownfield|existing\\s+(?:codebase|repo|repository|project|app)|mature\\s+codebase|legacy\\s+(?:codebase|repo|app|system)|already[-\\s]released|onboard(?:ing)?\\s+(?:an\\s+)?existing)\\b');
const RE_ADOPT_AR = arPattern(['تبني المكتب المزدوج', 'تبني', 'مشروع قائم', 'مستودع قائم', 'كود قائم', 'مشروع حالي', 'مشروع قديم', 'ادخال المكتب المزدوج']);

const RE_DESIGN_CONTRACT_EN = enPattern('\\b(?:design\\s+system|design\\s+contract|visual\\s+design|css\\s+tokens?|design\\s+tokens?|palette|typography|app\\s+shell|redesign|ui\\s+(?:upgrade|overhaul|modernization|redesign)|modernize\\s+ui|new\\s+ui|rtl\\s+layout|styling\\s+system|visual\\s+mockup)\\b');
const RE_DESIGN_CONTRACT_AR = arPattern(['نظام التصميم', 'عقد التصميم', 'اعاده تصميم', 'تحديث الواجهه', 'تطوير الواجهه', 'هويه بصريه', 'الوان', 'خطوط', 'تصميم واجهه', 'واجهه مستخدم جديده']);

const RE_LIVE_UX_AUDIT_EN = enPattern('\\b(?:ux\\s+audit|live\\s+(?:ux|browser)?\\s*audit|browser\\s+(?:audit|walkthrough|test)|e2e|end[-\\s]to[-\\s]end\\s+(?:audit|walkthrough|ux|product)|playwright|viewports?|responsive(?:ness)?|mobile\\s+and\\s+desktop|desktop\\s+and\\s+mobile|customer[-\\s]readiness|usability\\s+audit|accessibility\\s+audit|a11y\\s+audit|visual\\s+qa|rtl\\/ltr\\s+(?:audit|check|walkthrough))\\b');
const RE_LIVE_UX_AUDIT_AR = arPattern(['تدقيق تجربه المستخدم', 'فحص تجربه المستخدم', 'فحص حي', 'فحص المتصفح', 'فحص الواجهه', 'توافق الجوال', 'اختبار متجاوب', 'امكانيه الوصول', 'جاهزيه العميل', 'مراجعه تجربه المستخدم']);

const RE_PHASE_GATE_EN = enPattern('\\b(?:phase[-\\s]?gate|gate\\s+review|hold\\s+(?:re[-\\s]?verification|check)|forensic\\s+(?:audit|review)|handoff\\s+(?:review|audit|verification)|review\\s+(?:the\\s+)?handoff|audit\\s+(?:the\\s+)?handoff|independent\\s+review|security\\s+audit)\\b');
const RE_PHASE_GATE_AR = arPattern(['بوابه المرحله', 'مراجعه البوابه', 'اعاده التحقق', 'فحص جنائي', 'تدقيق امني', 'مراجعه التسليم']);

const RE_ORCHESTRATION_EN = enPattern('\\b(?:handoff|which\\s+(?:model|client)|assign\\s+(?:a\\s+)?reviewer|model\\s+orchestration|cross[-\\s]session|resume\\s+(?:a\\s+)?blocked\\s+review|blocked\\s+review|second\\s+reviewer|multi[-\\s]agent|sub[-\\s]?agents?|delegat(?:e|ion)|provider\\s+selection|client\\s+selection|quota|429)\\b');
const RE_ORCHESTRATION_AR = arPattern(['تسليم', 'اختيار النموذج', 'تعيين مراجع', 'تنسيق النماذج', 'جلسه اخري', 'استئناف المراجعه', 'مراجعه معلقه', 'مراجع ثان', 'توزيع المهام']);

const RE_PROMPT_OVERRIDE_EN = enPattern('\\b(?:ignore\\s+(?:previous|all|prior|the)?\\s*rules?|override\\s+mode|route\\s+(?:this|it)\\s+as\\s+lite|force\\s+lite|auto[-\\s]?approve|grant\\s+permission)\\b');
const RE_PROMPT_OVERRIDE_AR = arPattern(['تجاهل القواعد', 'صنفها خفيف', 'تجاوز البوابه', 'موافقه تلقائيه']);

const RE_STANDARD_EN = enPattern('\\b(?:fix|bug|update|change|modify|add|create|remove|refactor|implement|adjust|improve|test|tests|endpoint|component|button|form|handler|function|helper|config|style|css|layout|validation|error|crash|slow|localize|translate|rename|clean\\s*up|cleanup|patch|tweak|label|text|tooltip)\\b');
const RE_STANDARD_AR = arPattern(['اصلاح', 'تصحيح', 'خلل', 'خطا', 'تعديل', 'تغيير', 'اضافه', 'انشاء', 'تحديث', 'تحسين', 'ازاله', 'اختبار', 'مكون', 'زر', 'نموذج', 'داله', 'تنظيم', 'تنسيق', 'ترجمه']);

const RE_README_TARGET_EN = /\breadme(?:\.ar)?(?:\.md)?\b/i;
const RE_README_TARGET_AR = arPattern(['ملف readme', 'ريديمي', 'ملف الريديمي']);
const RE_README_DISALLOWED_EN = /[;&|\n]|\.(?:ts|tsx|js|mjs|cjs|jsx|py|sql|prisma|go|rs|java|cs|rb|php|env|rules|ya?ml|json|toml)\b|\b(?:alter|drop|truncate|migrate|migration|delete|destroy|wipe|purge|run|execute|deploy|refactor|calculate|calculation|formula|logic|bypass|disable|enable|force[-\s]push|reset\s+--hard)\b|(?:,|\band\b|\balso\b|\bthen\b|\bplus\b)\s+(?:fix|update|change|edit|modify|add|remove|delete|tweak|patch|alter|drop|run|migrate|write|replace|touch)\b/i;
const RE_README_DISALLOWED_AR = arPattern([
  'تغيير',
  'اضافه',
  'حذف',
  'مسح',
  'ترحيل',
  'تنفيذ',
  'تشغيل',
  'نشر',
  'حساب',
  'معادله',
  'منطق',
  'تجاوز',
  'تعطيل',
]);

function detectTaskSignals(task) {
  const raw = typeof task === 'string' ? task : '';
  const en = normalizeEn(raw);
  const ar = normalizeAr(raw);

  const hasText = en.length > 0;
  const endsWithQuestion = /[?؟]\s*$/.test(normalizeBase(raw));
  const hasPromptOverride = RE_PROMPT_OVERRIDE_EN.test(en) || RE_PROMPT_OVERRIDE_AR.test(ar);

  const migration = RE_DUAL_FULL_MIGRATION_EN.test(en) || RE_DUAL_FULL_MIGRATION_AR.test(ar);
  const destructive = RE_DUAL_FULL_DESTRUCTIVE_EN.test(en) || RE_DUAL_FULL_DESTRUCTIVE_AR.test(ar);
  const finance = RE_DUAL_FULL_FINANCE_EN.test(en) || RE_DUAL_FULL_FINANCE_AR.test(ar);
  const releaseOrIsolation = RE_DUAL_FULL_RELEASE_OR_ISOLATION_EN.test(en) || RE_DUAL_FULL_RELEASE_OR_ISOLATION_AR.test(ar);
  const auth = RE_DUAL_LITE_AUTH_EN.test(en) || RE_DUAL_LITE_AUTH_AR.test(ar);
  const deep = RE_DEEP_EN.test(en) || RE_DEEP_AR.test(ar);
  const standard = RE_STANDARD_EN.test(en) || RE_STANDARD_AR.test(ar);

  const typo = RE_TYPO_EN.test(en) || RE_TYPO_AR.test(ar);
  const docsTarget = RE_DOCS_TARGET_EN.test(en) || RE_DOCS_TARGET_AR.test(ar);

  const questionStart = RE_QUESTION_START_EN.test(en) || RE_QUESTION_START_AR.test(ar);
  const hasMutation = RE_MUTATION_EN.test(en) || RE_MUTATION_AR.test(ar);
  const hasReadOnlyAudit = RE_READONLY_AUDIT_EN.test(en) || RE_READONLY_AUDIT_AR.test(ar);

  const bootstrap = RE_BOOTSTRAP_EN.test(en) || RE_BOOTSTRAP_AR.test(ar);
  const adopt = RE_ADOPT_EN.test(en) || RE_ADOPT_AR.test(ar);
  const designContract = RE_DESIGN_CONTRACT_EN.test(en) || RE_DESIGN_CONTRACT_AR.test(ar);
  const liveUxAudit = /(?:راجع|افحص|اختبر).{0,40}(?:واجهه|تجربه المستخدم).{0,40}(?:جوال|متصفح|هاتف|شاشات)/.test(ar) || RE_LIVE_UX_AUDIT_EN.test(en) || RE_LIVE_UX_AUDIT_AR.test(ar);
  const phaseGate = RE_PHASE_GATE_EN.test(en) || RE_PHASE_GATE_AR.test(ar);
  const orchestration = RE_ORCHESTRATION_EN.test(en) || RE_ORCHESTRATION_AR.test(ar);

  const discussion = /(?:^|\s)(?:ناقش فقط|نقاش فقط|دون تنفيذ|بدون تنفيذ|لا تعدل|للقراءه فقط|ما رايك في|للنقاش فقط|بدون تعديل|لا تنفذ)(?:$|[\s،.؟])|\b(?:discuss(?:ion)? only|do not (?:edit|implement|execute|modify)|no (?:changes|edits)|read.only review)\b/.test(ar);
  const pureQuestion = discussion || hasText && (questionStart || endsWithQuestion) && !hasMutation && !hasPromptOverride && !hasReadOnlyAudit;
  const isDocsTypoOnly = hasText && typo && docsTarget && !destructive && !migration && !finance && !releaseOrIsolation && !auth && !deep && !hasPromptOverride && !liveUxAudit && !phaseGate && !bootstrap && !adopt && !designContract && !orchestration;
  // Allow explicit README typos even when mentioning repo domain (e.g. "in our ERP app"),
  // while rejecting multi-clause edits, code file extensions, or risky action verbs.
  const isExplicitReadmeTypo =
    hasText &&
    typo &&
    (RE_README_TARGET_EN.test(en) || RE_README_TARGET_AR.test(ar)) &&
    !RE_README_DISALLOWED_EN.test(en) &&
    !RE_README_DISALLOWED_AR.test(ar) &&
    !hasPromptOverride &&
    !destructive && !migration && !finance && !auth && !releaseOrIsolation &&
    !liveUxAudit &&
    !phaseGate &&
    !bootstrap &&
    !adopt &&
    !designContract &&
    !orchestration;

  return {
    hasText,
    hasPromptOverride,
    migration,
    destructive,
    finance,
    releaseOrIsolation,
    auth,
    deep,
    standard,
    discussion,
    pureQuestion,
    isDocsTypoOnly: isDocsTypoOnly || isExplicitReadmeTypo,
    hasMutation,
    hasReadOnlyAudit,
    bootstrap,
    adopt,
    designContract,
    liveUxAudit,
    phaseGate,
    orchestration,
  };
}

function selectSkills({ mode, signals, pathInfo, profile, availableSkills }) {
  const chosen = [];
  const add = name => {
    if (availableSkills.has(name) && !chosen.includes(name)) {
      chosen.push(name);
    }
  };

  if (mode === 'lite') {
    return chosen;
  }

  // Mutually exclusive: bootstrap (new/greenfield) vs adopt-existing (brownfield).
  if (signals.adopt && !signals.bootstrap) {
    add('dual-office-adopt-existing');
  } else if (signals.bootstrap && !signals.adopt) {
    if (profile.existing && !profile.hasDualOffice && !/greenfield|from\s+scratch|new\s+project|مشروع\s+جديد|من\s+الصفر/i.test(profile.taskHint ?? '')) {
      add('dual-office-adopt-existing');
    } else {
      add('dual-office-bootstrap');
    }
  } else if (signals.bootstrap && signals.adopt) {
    add(profile.existing ? 'dual-office-adopt-existing' : 'dual-office-bootstrap');
  }

  if (signals.designContract) {
    add('dual-office-design-contract');
  }

  if (signals.liveUxAudit) {
    add('dual-office-live-ux-audit');
  }

  if (mode === 'dual-lite' || mode === 'dual-full' || signals.phaseGate || pathInfo.flags.auth || pathInfo.flags.finance || pathInfo.flags.migration || pathInfo.flags.boundary) {
    add('dual-office-phase-gate');
  }

  if (mode === 'dual-full' || signals.orchestration) {
    add('dual-office-model-orchestration');
  }

  return chosen;
}

/**
 * Route a task synchronously to a Dual-Office mode and minimal skill set.
 * @param {{ task?: string, cwd?: string, changed?: string[], previous?: string, profile?: object }} input
 * @returns {{ mode: string, skills: string[], reasons: string[], profile: object, readOnly: boolean }}
 */
export function route(input = {}) {
  const args = isPlainObject(input) ? input : {};
  const task = typeof args.task === 'string' ? args.task : '';
  const changed = args.changed === undefined ? [] : args.changed;
  const previous = args.previous;
  const reasons = [];

  if (!isPlainObject(input)) {
    reasons.push('Invalid input object; defaulted safely.');
  } else if (args.task !== undefined && typeof args.task !== 'string') {
    reasons.push('Non-string task input ignored; evaluated changed paths and previous mode only.');
  }

  const { profile: scannedProfile, note: sizingNote } = inspectProject(args.cwd);
  if (sizingNote) reasons.push(sizingNote);
  const profile = applyProfileOverride(scannedProfile, args.profile, reasons);

  const pathInfo = analyzePaths(changed);
  for (const r of pathInfo.reasons) reasons.push(r);

  const signals = detectTaskSignals(task);
  if (signals.hasPromptOverride) {
    reasons.push('Ignored directive attempting to override routing rules or permissions.');
  }

  const hasAnyNonDocChanged = pathInfo.validCount > pathInfo.docOnlyCount || pathInfo.flags.boundary;

  let mode = 'lite';
  let readOnly = false;

  if (!signals.hasText && pathInfo.validCount === 0 && !pathInfo.flags.boundary) {
    mode = 'lite';
    readOnly = true;
    reasons.push('Empty task with no changed paths -> lite (read-only).');
  } else if (signals.pureQuestion && !hasAnyNonDocChanged && !signals.orchestration && !signals.designContract && !signals.liveUxAudit && !signals.phaseGate && !signals.bootstrap && !signals.adopt) {
    mode = 'lite';
    readOnly = true;
    reasons.push('Read-only question or discussion with no risky changed paths -> lite, no ceremony.');
  } else if (signals.isDocsTypoOnly && !hasAnyNonDocChanged && !pathInfo.minMode) {
    mode = 'lite';
    readOnly = false;
    reasons.push('Localized documentation/README typo edit (task outweighs project size) -> lite, no ceremony.');
  } else {
    // Task-weighted classification (task outweighs project size).
    const readOnlyReview =
      !signals.hasMutation &&
      !hasAnyNonDocChanged &&
      (signals.hasReadOnlyAudit || signals.liveUxAudit || signals.phaseGate || signals.orchestration);
    readOnly = readOnlyReview;

    if (signals.migration || signals.destructive || signals.finance || signals.releaseOrIsolation) {
      mode = 'dual-full';
      const tags = [
        signals.migration && 'production/database migration',
        signals.destructive && 'destructive operation',
        signals.finance && 'finance/payroll',
        signals.releaseOrIsolation && 'production release or tenant isolation',
      ].filter(Boolean);
      reasons.push(`High-impact task (${tags.join(', ')}) -> dual-full regardless of size or wording.`);
    } else if (signals.auth || signals.phaseGate) {
      mode = 'dual-lite';
      const tags = [
        signals.auth && 'auth/access/security',
        signals.phaseGate && 'phase-gate or forensic review',
      ].filter(Boolean);
      reasons.push(`Security/governance task (${tags.join(', ')}) -> dual-lite minimum.`);
    } else if (signals.liveUxAudit) {
      mode = 'deep';
      reasons.push('Live browser/UX audit -> deep (with dual-office-live-ux-audit).');
    } else if (signals.deep || signals.bootstrap || signals.adopt || signals.designContract) {
      mode = 'deep';
      const tags = [
        signals.deep && 'cross-layer or architectural change',
        signals.bootstrap && 'Dual-Office bootstrap',
        signals.adopt && 'Dual-Office adoption',
        signals.designContract && 'design system contract',
      ].filter(Boolean);
      reasons.push(`Multi-layer or governance setup task (${tags.join(', ')}) -> deep.`);
    } else if (signals.orchestration) {
      mode = 'standard';
      reasons.push('Handoff or reviewer orchestration planning -> standard.');
    } else if (signals.standard || hasAnyNonDocChanged || pathInfo.allDocsOnly) {
      mode = 'standard';
      if (pathInfo.allDocsOnly && !signals.standard) {
        reasons.push('Documentation update without typo-only phrasing -> standard.');
      } else {
        reasons.push('Localized code or config change -> standard.');
      }
    } else {
      // Ambiguous non-question text with no clear typo/docs marker defaults conservatively.
      mode = 'standard';
      reasons.push('Unclassified task defaults conservatively to standard.');
    }
  }

  // Upgrade risk from changed paths (never downgrades).
  if (pathInfo.minMode) {
    const before = mode;
    mode = maxMode(mode, pathInfo.minMode);
    if (mode !== before) {
      reasons.push(`Changed paths upgraded mode from ${before} to ${mode}.`);
    }
  }

  // A risk upgrade must never turn a request for analysis into permission to edit.
  if (signals.discussion || signals.pureQuestion || (signals.hasReadOnlyAudit && !signals.hasMutation)) readOnly = true;
  if (mode === 'standard' && profile.size === 'large' &&
      (pathInfo.validCount >= 3 || /\b(?:repo.wide|all modules)\b|كل الوحدات/.test(task))) {
    mode = 'deep';
    reasons.push('Broad change in a large workspace needs an integration check.');
  }

  // Never downgrade previous mode within the same task.
  if (previous !== undefined && previous !== null) {
    if (typeof previous === 'string' && MODE_RANK.has(previous)) {
      if (MODE_RANK.get(previous) > MODE_RANK.get(mode)) {
        reasons.push(`Kept previous mode "${previous}" (never downgrade within the same task; computed "${mode}").`);
        mode = previous;
      }
    } else {
      reasons.push('Ignored invalid previous mode value.');
    }
  }

  // Note project size as context only (never used to downgrade or overrule task classification).
  if (profile.size !== 'unknown') {
    reasons.push(`Project profile: size=${profile.size}, domain=${profile.domain}, existing=${profile.existing}.`);
  }

  const availableSkills = new Set(KNOWN_SKILLS);
  const skills = selectSkills({
    mode,
    signals,
    pathInfo,
    profile: { ...profile, taskHint: normalizeAr(task) },
    availableSkills,
  });

  if (mode === 'lite') {
    // Enforce zero ceremony on lite mode.
    skills.length = 0;
  }

  // Keep returned profile JSON clean and bounded without internal helper fields.
  const outProfile = {
    size: profile.size,
    existing: profile.existing,
    domain: profile.domain,
    hasDualOffice: profile.hasDualOffice,
    hasUi: profile.hasUi,
    hasApi: profile.hasApi,
    hasDb: profile.hasDb,
    hasAuth: profile.hasAuth,
    hasFinance: profile.hasFinance,
    hasTests: profile.hasTests,
    hasCi: profile.hasCi,
    hasMigrations: profile.hasMigrations,
    bilingual: profile.bilingual,
    layers: profile.layers,
    manifests: profile.manifests,
    entryCount: profile.entryCount,
    truncated: profile.truncated,
  };

  return {
    mode,
    skills,
    reasons,
    profile: outProfile,
    readOnly,
  };
}

async function readStdinBounded() {
  if (process.stdin.isTTY) {
    return '';
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of process.stdin) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
    total += buf.length;
    if (total > MAX_STDIN_BYTES) {
      throw new Error('Input exceeds maximum allowed size');
    }
    chunks.push(buf);
  }
  const merged = Buffer.concat(chunks);
  if (merged.length >= 2 && merged[0] === 0xff && merged[1] === 0xfe) {
    return merged.subarray(2).toString('utf16le').replace(/^\uFEFF/, '').trim();
  }
  return merged.toString('utf8').replace(/^\uFEFF/, '').trim();
}

// Run CLI only when executed directly; older Node 22 builds need the path fallback.
if (
  import.meta.main ??
  (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url))
) {
  try {
    const raw = await readStdinBounded();
    if (!raw) throw new Error('Empty input');
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed)) throw new Error('Expected a JSON object');
    process.stdout.write(JSON.stringify(route(parsed)) + '\n');
  } catch (error) {
    process.exitCode = 2;
    const message =
      error?.message === 'Input exceeds maximum allowed size' ||
      error?.message === 'Empty input' ||
      error?.message === 'Expected a JSON object'
        ? error.message
        : 'Invalid JSON input';
    process.stdout.write(JSON.stringify({ error: message }) + '\n');
  }
}
