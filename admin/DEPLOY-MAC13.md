# Admin on mac13 (not deployed yet)

Run the notes admin on mac13 so I can publish from my phone. Only I get in,
through Cloudflare Access. It keeps itself on the latest `main`.

```
phone / laptop ──HTTPS──▶ Cloudflare Access (login) ──▶ Tunnel ──▶ Caddy (sites/site-admin.caddy)
                ──▶ host.docker.internal:4401 ──▶ admin/server.mjs (launchd, 127.0.0.1 only)
```

- Checkout: `/Users/admin/dev/personal-server/apps/ali-links-admin`, a clone
  of https://github.com/alialfredji/ali-links on `main`.
- Service: `com.alialfredji.ali-links-admin` (KeepAlive), port 4401.
- Updater: `com.alialfredji.ali-links-admin-update`, every 5 minutes.
  Fast-forwards to `origin/main`, pushes any publish that failed to push,
  runs `pnpm install` when the lockfile changed, restarts the admin when its
  code changed. Publish itself also does `git pull --rebase` first.
- Settings: `/Users/admin/dev/personal-server/secrets/apps/ali-links-admin.env`
  (mode 600), from `admin/mac13/admin.env.example`.
- Second lock: with `ADMIN_ORIGIN` set, the server checks the Access token on
  every request (signature, team, audience, expiry, email). Without Access
  settings it refuses to start. `/healthz` is the only open path.
- Logs: `/Users/admin/dev/personal-server/logs/ali-links-admin*.log`.

## Steps (from this Mac)

1. **Push rights for mac13.** It pushes to `main`, so it needs write access:
   a deploy key with write access on the repo (Settings > Deploy keys), cloned
   over SSH. If `main` gets branch protection that requires PRs, publishing
   stops working; allow this key to bypass, or set `PUBLISH_BRANCH`.
2. **Clone and install:**
   ```bash
   ssh mac13 'zsh -lc "cd ~/dev/personal-server/apps && git clone git@github.com:alialfredji/ali-links.git ali-links-admin && cd ali-links-admin && git config user.name \"Ali Alfredji\" && git config user.email <email> && pnpm install --frozen-lockfile"'
   ```
   `pnpm install` also turns on the draft-leak pre-commit hook.
3. **Private files** (never in git): copy `drafts/PRIVATE-RULES.md` and,
   if I made one, `drafts/banned-words.txt` (one word per line; the note
   linter and the hook block them):
   ```bash
   scp ~/dev/projects/ali-links-drafts/{PRIVATE-RULES.md,banned-words.txt} mac13:dev/personal-server/apps/ali-links-admin/drafts/
   ```
4. **Settings:** copy `admin/mac13/admin.env.example` to the secrets path,
   fill in the Access audience tag and my email, `chmod 600`.
5. **Cloudflare Access:** add an Access app for `site-admin.zayl.dev` (same
   org as finance: `alfredji.cloudflareaccess.com`, policy "Ali only"). Copy
   its audience tag into the env file.
6. **Caddy route** `sites/site-admin.caddy`, then validate and reload:
   ```
   http://site-admin.zayl.dev {
   	reverse_proxy host.docker.internal:4401
   }
   ```
7. **launchd:**
   ```bash
   ssh mac13 'cp ~/dev/personal-server/apps/ali-links-admin/admin/mac13/*.plist ~/Library/LaunchAgents/ && launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.alialfredji.ali-links-admin.plist && launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.alialfredji.ali-links-admin-update.plist'
   ```
8. **Verify:** `curl -s http://127.0.0.1:4401/healthz` on mac13 gives `ok`;
   `curl -sI https://site-admin.zayl.dev` gives a 302 to the Access login;
   any other path on 127.0.0.1 without a token gives 403. Then publish a
   test note from my phone and unpublish it.

## Draft with Claude on mac13

- `claude` is at `/Users/admin/.local/bin/claude` and logged in already.
- Voice notes: the vault on mac13 has `~/Obsidian/Default/daily-voicenotes`
  (set in the env file).
- `convos` is **not** on mac13 yet. Without it the sessions search says so
  and drafting from voice notes still works. To add it:
  `brew install alialfredji/tap/convos`. It only sees sessions run on mac13.

## Rollback

- Stop: `launchctl bootout gui/$(id -u)/com.alialfredji.ali-links-admin`
  (and the `-update` one), remove `sites/site-admin.caddy`, reload Caddy.
- Bad publish: revert the commit on GitHub, or Unpublish in the admin.
