/**
 * Ship one change to the site: run the checks, commit only the named files,
 * `git pull --rebase`, push. Used by Publish, Unpublish, saving a published
 * note and saving site text in the admin.
 *
 * Safe by design:
 * - only paths that pass `allowed()` can be staged; never drafts/ or .env
 * - `git commit --only -- <files>` commits those files and nothing else, even
 *   when other changes are staged
 * - the repo must be on the publish branch, so a laptop on a feature branch
 *   never pushes that branch to main
 * - one ship at a time (a queue), so two clicks can't race in git
 */
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const NOTE = /^src\/content\/notes\/[a-z0-9]+(-[a-z0-9]+)*\.md$/;

export class ShipError extends Error {
  constructor(stage, message, output = '') {
    super(message);
    this.stage = stage;
    this.output = String(output || '')
      .trim()
      .slice(-2000);
  }
}

function sh(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      cmd,
      args,
      { maxBuffer: 32 * 1024 * 1024, timeout: 5 * 60 * 1000, ...opts },
      (err, stdout, stderr) => {
        if (err) {
          err.output = `${stdout || ''}${stderr || ''}`;
          reject(err);
        } else resolve(`${stdout || ''}${stderr || ''}`);
      },
    );
  });
}

/** github.com remote URL -> https://github.com/<owner>/<repo>, else null. */
export function webUrl(remoteUrl) {
  const m =
    /github\.com[:/]+([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(
      String(remoteUrl || '').trim(),
    ) || null;
  return m ? `https://github.com/${m[1]}/${m[2]}` : null;
}

/**
 * @param {object} o
 * @param {string} o.repo        repo root
 * @param {string} [o.branch]    branch to push to (PUBLISH_BRANCH, default main)
 * @param {string} [o.remote]    remote name (default origin)
 * @param {(rel:string)=>boolean} [o.extraAllowed] more paths that may be committed
 * @param {string} [o.checkCmd]  shell-free command run before commit, e.g. "pnpm check"; "" skips
 * @param {string} [o.formatCmd] shell-free command that formats the files in place before the checks; "" skips
 */
export function createPublisher({
  repo,
  branch = 'main',
  remote = 'origin',
  extraAllowed = () => false,
  checkCmd = 'pnpm check',
  formatCmd = '',
}) {
  const git = (...args) => sh('git', ['-C', repo, ...args]);
  let queue = Promise.resolve();

  function allowed(rel) {
    if (typeof rel !== 'string' || !rel || rel.includes('\\')) return false;
    const norm = path.posix.normalize(rel);
    if (norm !== rel || norm.startsWith('..') || path.posix.isAbsolute(norm))
      return false;
    if (/^drafts\//.test(norm) || /(^|\/)\.env/.test(norm)) return false;
    return NOTE.test(norm) || extraAllowed(norm);
  }

  /** The deploy fails on badly formatted files, so tidy them before the commit. */
  async function format(files) {
    const present = files.filter((f) => existsSync(path.join(repo, f)));
    if (!formatCmd || !present.length) return;
    const [cmd, ...args] = formatCmd.split(/\s+/).filter(Boolean);
    try {
      await sh(cmd, [...args, ...present], { cwd: repo });
    } catch (e) {
      throw new ShipError(
        'checks',
        'Could not format the text. Nothing was committed.',
        e.output || e.message,
      );
    }
  }

  async function runChecks(files, extraChecks) {
    for (const check of extraChecks || []) await check(files);
    if (!checkCmd) return;
    const [cmd, ...args] = checkCmd.split(/\s+/).filter(Boolean);
    try {
      await sh(cmd, args, { cwd: repo, env: { ...process.env, CI: '1' } });
    } catch (e) {
      throw new ShipError(
        'checks',
        `The site checks failed (${checkCmd}). Nothing was committed.`,
        e.output || e.message,
      );
    }
  }

  async function pullRebase() {
    try {
      await git('pull', '--rebase', '--autostash', remote, branch);
    } catch (e) {
      await git('rebase', '--abort').catch(() => {});
      throw new ShipError(
        'pull',
        `Could not bring in the latest ${branch} from GitHub. Your change is committed on this computer and goes out with the next publish.`,
        e.output || e.message,
      );
    }
  }

  async function shipNow({ files, message, checks, onStage = () => {} }) {
    if (!Array.isArray(files) || !files.length)
      throw new ShipError('input', 'Nothing to publish.');
    for (const f of files)
      if (!allowed(f))
        throw new ShipError('input', `The admin may not commit ${f}.`);
    if (typeof message !== 'string' || !message.trim())
      throw new ShipError('input', 'A commit message is needed.');

    onStage('branch');
    const head = (await git('rev-parse', '--abbrev-ref', 'HEAD')).trim();
    if (head !== branch)
      throw new ShipError(
        'branch',
        `The site folder is on "${head}", not "${branch}". Switch it to ${branch} first, so only this change goes live.`,
      );

    onStage('checks');
    await format(files);
    await runChecks(files, checks);

    onStage('commit');
    // A path is staged when it is on disk or known to git (a deletion).
    const present = [];
    for (const f of files) {
      if (existsSync(path.join(repo, f))) present.push(f);
      else if (
        await git('ls-files', '--error-unmatch', '--', f).catch(() => '')
      )
        present.push(f);
    }
    let changed = false;
    if (present.length) {
      await git('add', '-A', '--', ...present);
      try {
        await git('diff', '--cached', '--quiet', '--', ...present);
      } catch {
        changed = true;
      }
    }
    if (changed) {
      try {
        await git('commit', '--only', '-m', message, '--', ...present);
      } catch (e) {
        throw new ShipError(
          'commit',
          'Git refused the commit. Nothing was pushed.',
          e.output || e.message,
        );
      }
    }

    onStage('pull');
    await pullRebase();

    onStage('push');
    try {
      await git('push', remote, `HEAD:${branch}`);
    } catch {
      // Someone pushed in between: bring it in once and try again.
      await pullRebase();
      try {
        await git('push', remote, `HEAD:${branch}`);
      } catch (e) {
        throw new ShipError(
          'push',
          `Could not push to ${branch}. Your change is committed on this computer and goes out with the next publish.`,
          e.output || e.message,
        );
      }
    }

    const commit = (await git('rev-parse', 'HEAD')).trim();
    const remoteUrl = await git('remote', 'get-url', remote).catch(() => '');
    const web = webUrl(remoteUrl);
    return {
      ok: true,
      changed,
      commit,
      short: commit.slice(0, 7),
      url: web ? `${web}/commit/${commit}` : null,
      branch,
    };
  }

  /** Queue a ship. Resolves with the result or rejects with a ShipError. */
  function ship(opts) {
    const run = queue.then(() => shipNow(opts));
    queue = run.catch(() => {});
    return run;
  }

  return { ship, allowed, branch, remote };
}
