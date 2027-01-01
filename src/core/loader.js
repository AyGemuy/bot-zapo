import fs from "node:fs";
import { wrapCmd } from "@/services/sandbox.js";
import path from "node:path";
import { pathToFileURL } from "node:url";

import chalk from "chalk";

import { ui } from "@/ui/ui.js";

import { detectCategory, groupByCategory } from "@/core/categories.js";
import { app } from "@/core/state.js";
import { PLUGINS } from "@/core/paths.js";

import { RT } from "@/core/runtime.js";
// execute({ sock, ctx, msg, ... }) → true; execute(sock, ctx, msg) (gaya lama) → false
function isObjStyle(fn) {
  if (typeof fn !== "function" || fn.length > 1) return false;
  return fn.length === 0 || /^[^(]*\(\s*\{/.test(Function.prototype.toString.call(fn));
}
const INTERCEPT =
  /\/plugins\/(ai|game|fun|search|rpg)\/|\/plugins\/(auto\/(ai-session|dym)|tools\/(cmd-msg|jadibot))\.js$/;

class CommandLoader {
  constructor(opts = {}) {
    this.pluginsDir = path.resolve(opts.dir || PLUGINS);
    this.logger = opts.logger || console;
    this.commandMap = new Map();
    this.fileMap = new Map();
    this.beforeHandlers = [];
    this.watcher = null;
    this._timers = new Map();
    app.runtime.loader = this;
    app.runtime.loader = this;
    this._ensureDir();
  }
  _ensureDir() {
    try {
      if (!fs.existsSync(this.pluginsDir)) {
        fs.mkdirSync(this.pluginsDir, {
          recursive: true
        });
      }
    } catch {}
  }
  get commands() {
    return this.commandMap;
  }
  async _importFresh(filePath) {
    const pre = this._pre?.get(filePath);
    if (pre) {
      this._pre.delete(filePath);
      return pre;
    }
    const href = pathToFileURL(filePath).href + `?t=${Date.now()}`;
    return import(href);
  }
  _normalize(exported, filePath) {
    if (!exported) return [];
    if (typeof exported === "function") {
      const fn = exported;
      const folderName = path.basename(path.dirname(filePath));
      const helpNames = Array.isArray(fn.help) ? fn.help : fn.help ? [fn.help] : [];
      const primaryName =
        helpNames[0] ||
        (typeof fn.command === "string"
          ? fn.command
          : fn.command || fn.help
            ? path.basename(filePath, ".js")
            : null);
      const isOwnerCmd = Boolean(fn.owner || fn.rowner);
      return [
        {
          name: primaryName ? String(primaryName).toLowerCase() : null,
          aliases: helpNames.slice(1).map(a => String(a).toLowerCase()),
          description: fn.description ?? "",
          example: fn.example ?? "",
          category: detectCategory(fn.tags?.[0] || fn.category),
          tags: fn.tags ?? [],
          help: helpNames,
          cooldown: Number(fn.cooldown) || 0,
          limit: Boolean(fn.limit),
          premium: Boolean(fn.premium),
          register: Boolean(fn.register),
          owner: isOwnerCmd,
          group: Boolean(fn.group),
          private: Boolean(fn.private),
          admin: Boolean(fn.admin),
          botAdmin: Boolean(fn.botAdmin),
          nsfw: Boolean(fn.nsfw),
          command: fn.command ?? null,
          before: fn.before ?? null,
          async execute(sock, ctx, msg) {
            const cleanSenderNumber = String(ctx.senderNumber || ctx.sender || "")
              .split("@")[0]
              .split(":")[0]
              .replaceAll(/\D/g, "");
            const rawOwners = [
              ...(Array.isArray(app.config?.owner)
                ? app.config.owner.flat(Infinity)
                : [app.config?.owner]),
              app.config?.author?.number
            ].filter(Boolean);
            const owners = rawOwners.map(v =>
              String(v).split("@")[0].split(":")[0].replaceAll(/\D/g, "")
            );
            const isOwner =
              ctx.isOwner === true ||
              msg.key?.fromMe ||
              ctx.isFromMe ||
              owners.includes(cleanSenderNumber) ||
              app.db?.user?.[ctx.sender]?.ownerAcces === true;
            if (fn.command instanceof RegExp) {
              const withoutPrefix = ctx.prefix
                ? (ctx.text ?? "").slice(ctx.prefix.length).trim()
                : (ctx.text ?? "").trim();
              fn.command.lastIndex = 0;
              if (!fn.command.test(withoutPrefix.split(" ")[0])) return;
              fn.command.lastIndex = 0;
            }
            await fn(msg, {
              sock,
              ctx,
              db: {
                data: app.db?.cmd ?? {}
              },
              args: ctx.args ?? [],
              text: ctx.query ?? "",
              command: ctx.cmd,
              usedPrefix: ctx.prefix ?? "",
              isOwner,
              isROwner: isOwner
            });
          },
          _raw: fn,
          filePath
        }
      ];
    }
    if (typeof exported === "object" && !Array.isArray(exported)) {
      const cmd = exported;
      const folderName = path.basename(path.dirname(filePath));
      const category = detectCategory(cmd.category || cmd.tags?.[0]);
      const isOwnerCmd = Boolean(cmd.owner || cmd.rowner);
      const executeFn =
        typeof cmd.execute === "function"
          ? cmd.execute
          : typeof cmd.run === "function"
            ? cmd.run
            : null;
      const beforeFn = typeof cmd.before === "function" ? cmd.before : null;
      if (!executeFn && !beforeFn) return [];
      const name = cmd.name
        ? String(cmd.name).toLowerCase()
        : executeFn
          ? path.basename(filePath, ".js").toLowerCase()
          : null;
      const rawAliases = Array.isArray(cmd.aliases)
        ? cmd.aliases
        : cmd.aliases
          ? [cmd.aliases]
          : [];
      const aliases = rawAliases.map(a => String(a).toLowerCase());
      return [
        {
          name,
          aliases,
          description: cmd.description ?? "",
          example: cmd.example ?? "",
          category,
          tags: cmd.tags ?? [],
          help: cmd.help || (name ? [name] : []),
          cooldown: Number(cmd.cooldown) || 0,
          limit: Boolean(cmd.limit),
          premium: Boolean(cmd.premium),
          register: Boolean(cmd.register),
          owner: isOwnerCmd,
          group: Boolean(cmd.group),
          private: Boolean(cmd.private),
          admin: Boolean(cmd.admin),
          botAdmin: Boolean(cmd.botAdmin),
          nsfw: Boolean(cmd.nsfw),
          hidden: Boolean(cmd.hidden), // tetap bisa dipakai, tapi tidak dicantumkan di menu
          command: cmd.command ?? null,
          before: beforeFn,
          fallback: Boolean(cmd.fallback),
          execute: executeFn,
          obj: isObjStyle(executeFn), // gaya baru: execute({ sock, ctx, msg, ... })
          // perintah tambahan (mis. keluarga endpoint API yang ditemukan otomatis)
          dynamic: typeof cmd.dynamic === "function" ? cmd.dynamic : null,
          meta: cmd.meta ?? null,
          _raw: cmd,
          filePath
        }
      ];
    }
    if (Array.isArray(exported)) {
      return exported.flatMap(e => this._normalize(e, filePath));
    }
    return [];
  }
  async loadPlugin(filePath) {
    filePath = path.resolve(filePath);
    try {
      const mod = await this._importFresh(filePath);
      const exported = mod?.default ?? mod;
      await this.unloadPlugin(filePath);
      const cmds = this._normalize(exported, filePath);
      if (!cmds.length) return { ok: true, n: 0 };
      const registeredKeys = [];
      for (const cmd of cmds) {
        wrapCmd(cmd, path.relative(this.pluginsDir, filePath));
        if (typeof cmd.before === "function") {
          this.beforeHandlers.push({
            filePath,
            fn: cmd.before,
            category: cmd.category,
            fallback: Boolean(cmd.fallback), // dijalankan hanya bila tak ada hook lain yang menangani
            // hook yang "menelan" pesan (jawaban game, balasan AI, saran perintah) mengalah pada perintah
            intercept: cmd.intercept ?? INTERCEPT.test(String(filePath).replaceAll("\\", "/"))
          });
        }
        if (cmd.name && typeof cmd.execute === "function") {
          const name = cmd.name;
          if (!this.commandMap.has(name)) {
            this.commandMap.set(name, cmd);
            registeredKeys.push(name);
          }
          for (const al of cmd.aliases) {
            if (!this.commandMap.has(al)) {
              this.commandMap.set(al, cmd);
              registeredKeys.push(al);
            }
          }
          // perintah tambahan dari plugin (mis. keluarga endpoint API yang ditemukan otomatis)
          if (typeof cmd.dynamic === "function") {
            try {
              const extra = await cmd.dynamic({ existing: new Set(this.commandMap.keys()) });
              for (const d of Array.isArray(extra) ? extra : []) {
                const dn = String(d?.name ?? "").toLowerCase();
                if (!dn || this.commandMap.has(dn)) continue;
                this.commandMap.set(dn, {
                  ...cmd,
                  name: dn,
                  aliases: [],
                  category: d.category ?? cmd.category,
                  description: d.description ?? cmd.description,
                  hidden: d.hidden ?? cmd.hidden,
                  meta: d.meta ?? {},
                  dynamic: undefined
                });
                registeredKeys.push(dn);
              }
            } catch (e) {
              this.logger?.warn?.(
                chalk.yellow(`  ↳ dynamic ${path.basename(filePath)}: ${e?.message ?? e}`)
              );
            }
          }
        }
      }
      this.fileMap.set(filePath, registeredKeys);
      const rel = path.relative(this.pluginsDir, filePath);
      // Saat loadAll (quiet) hasil diringkas jadi SATU baris; hot-reload mencetak satu baris pendek per berkas.
      if (!this._quiet)
        this.logger.log(
          chalk.hex("#10B981")("[ PLUGIN ] ") +
            chalk.hex("#94A3B8")(`↻ ${rel}`) +
            chalk.hex("#F59E0B")(
              ` (${registeredKeys.slice(0, 4).join(", ") || "middleware"}${registeredKeys.length > 4 ? ` +${registeredKeys.length - 4}` : ""})`
            )
        );
      return { ok: true, n: registeredKeys.length };
    } catch (e) {
      const rel = path.relative(this.pluginsDir, filePath);
      if (this._quiet) this._errors.push({ rel, msg: e.message });
      else this.logger.error(chalk.redBright(`[ PLUGIN ] ✖ ${rel}: ${e.message}`));
      return { ok: false, n: 0 };
    }
  }
  async unloadPlugin(filePath) {
    filePath = path.resolve(filePath);
    const keys = this.fileMap.get(filePath);
    if (keys) {
      for (const key of keys) {
        const entry = this.commandMap.get(key);
        if (entry?.filePath === filePath) {
          this.commandMap.delete(key);
        }
      }
    }
    this.beforeHandlers = this.beforeHandlers.filter(b => b.filePath !== filePath);
    this.fileMap.delete(filePath);
  }
  async reloadPlugin(filePath) {
    filePath = path.resolve(filePath);
    await this.unloadPlugin(filePath);
    await this.loadPlugin(filePath);
  }
  _walkDir(dir) {
    const results = [];
    if (!fs.existsSync(dir)) return results;
    try {
      const entries = fs.readdirSync(dir, {
        withFileTypes: true
      });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push(...this._walkDir(full));
        } else if (entry.isFile() && entry.name.endsWith(".js")) {
          results.push(full);
        }
      }
    } catch {}
    return results;
  }
  /** Muat semua plugin → satu progress bar animasi (TTY) lalu satu baris ringkasan; kegagalan dirinci di bawahnya. */
  async loadAll() {
    this._ensureDir();
    const files = this._walkDir(this.pluginsDir);
    const t0 = Date.now(),
      tty = process.stdout.isTTY && !RT.noColor;
    this._quiet = true;
    this._errors = [];
    let cmds = 0,
      bad = 0,
      i = 0;
    ui.step("plugin", "run", `memuat ${files.length} berkas…`);
    function bar() {
      ui.progress(
        "plugin",
        (i / Math.max(files.length, 1)) * 100,
        `memuat ${i}/${files.length} berkas`
      );
      if (!tty || (!ui.done && RT.logClear)) return; // panel startup sudah menampilkan progres
      const W = 24,
        f = Math.round((W * i) / Math.max(files.length, 1));
      process.stdout.write(
        `\r\x1b[2K  ${chalk.cyan("◌")} ${chalk.bold("Plugin")} ${chalk.cyan("█".repeat(f))}${chalk.gray("░".repeat(W - f))} ${String(i).padStart(3)}/${files.length}`
      );
    }
    // Muat modul paralel (jendela 24 berkas) → init jauh lebih cepat; pendaftaran tetap berurutan
    this._pre = new Map();
    const WIN = 24;
    const kick = k => {
      if (k >= files.length) return;
      const p = this._importFresh(files[k]);
      p.catch(() => {});
      this._pre.set(files[k], p);
    };
    for (let k = 0; k < Math.min(WIN, files.length); k++) kick(k);
    let nextKick = Math.min(WIN, files.length);
    for (const f of files) {
      kick(nextKick++);
      const r = await this.loadPlugin(f);
      if (r?.ok) cmds += r.n;
      else bad++;
      if (++i % 4 === 0) bar();
    }
    this._quiet = false;
    this._pre = null;
    if (tty) process.stdout.write("\r\x1b[2K");
    const cats = Object.keys(this.getCommandsByCategory()).length;
    const sec = ((Date.now() - t0) / 1e3).toFixed(1);
    this.logger.log(
      `[ PLUGIN ] ${files.length - bad} berkas · ${new Set(this.commandMap.values()).size} perintah · ${cats} kategori${bad ? ` · ${bad} gagal` : ""} · ${sec}s`
    );
    for (const e of this._errors.slice(0, 5)) this.logger.error(`[ PLUGIN ] ✖ ${e.rel}: ${e.msg}`);
    if (this._errors.length > 5)
      this.logger.error(`[ PLUGIN ] … dan ${this._errors.length - 5} kegagalan lain`);
    return { files: files.length, failed: bad, commands: cmds };
  }
  _debounce(key, fn, ms = 200) {
    if (this._timers.has(key)) clearTimeout(this._timers.get(key));
    const t = setTimeout(() => {
      this._timers.delete(key);
      fn();
    }, ms);
    this._timers.set(key, t);
  }
  watch() {
    if (this.watcher) return;
    this._ensureDir();
    // fs.watch bawaan Node (rekursif); menggantikan chokidar. rename = tambah/hapus, change = ubah.
    const known = new Set();
    const walk = dir => {
      try {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const fp = path.join(dir, e.name);
          if (e.isDirectory()) walk(fp);
          else if (fp.endsWith(".js")) known.add(fp);
        }
      } catch {}
    };
    walk(this.pluginsDir);
    const onChange = fp => {
      this._debounce(
        fp,
        () => {
          const exists = fs.existsSync(fp);
          if (!exists) {
            if (known.delete(fp)) this.unloadPlugin(fp);
          } else if (!known.has(fp)) {
            known.add(fp);
            this.loadPlugin(fp);
          } else this.reloadPlugin(fp);
        },
        300
      );
    };
    const viaChokidar = RT.loaderWatch !== "fs"; // chokidar utama; fs.watch bawaan Node bila chokidar tak terpasang / RT.loaderWatch="fs"
    if (!viaChokidar) {
      try {
        this.watcher = fs.watch(
          this.pluginsDir,
          { recursive: true, persistent: true },
          (event, name) => {
            if (!name || !String(name).endsWith(".js")) return;
            onChange(path.join(this.pluginsDir, String(name)));
          }
        );
        this.watchMode = "fs";
        this.watcher.on("error", () => this._watchChokidar(onChange));
        return;
      } catch {
        // fs.watch rekursif tak tersedia di platform ini → cadangan chokidar
      }
    }
    this._watchChokidar(onChange);
  }
  /** Cadangan: chokidar (optionalDependencies). Diam bila tak terpasang. */
  _watchChokidar(onChange) {
    if (this._chok) return;
    this._chok = true;
    try {
      this.watcher?.close?.();
    } catch {}
    import("chokidar")
      .then(({ default: chokidar }) => {
        this._chok = true;
        this.watchMode = "chokidar";
        const w = chokidar.watch(this.pluginsDir, { ignoreInitial: true });
        for (const ev of ["add", "change", "unlink"])
          w.on(ev, fp => String(fp).endsWith(".js") && onChange(fp));
        w.on("error", () => {});
        this.watcher = w;
      })
      .catch(() => {
        // chokidar tidak ada → cadangan fs.watch bawaan Node
        this._chok = false;
        this.watchMode = "fs";
        try {
          this.watcher = fs.watch(
            this.pluginsDir,
            { recursive: true, persistent: true },
            (ev, name) => {
              if (name && String(name).endsWith(".js"))
                onChange(path.join(this.pluginsDir, String(name)));
            }
          );
        } catch {}
      });
  }
  getCommand(name) {
    if (!name) return undefined;
    return this.commandMap.get(String(name).toLowerCase());
  }
  getCommandByRegex(text) {
    for (const [, cmd] of this.commandMap) {
      if (cmd.command instanceof RegExp) {
        cmd.command.lastIndex = 0;
        if (cmd.command.test(text)) return cmd;
      }
    }
    return undefined;
  }
  listCommands() {
    return [...new Set(this.commandMap.keys())];
  }
  getCommandsByCategory() {
    const list = [];
    const seen = new Set();
    for (const [, cmd] of this.commandMap) {
      if (!cmd.name || cmd.hidden || seen.has(cmd.name)) continue;
      seen.add(cmd.name);
      list.push({
        name: cmd.name,
        category: cmd.category,
        aliases: cmd.aliases ?? [],
        description: cmd.description,
        example: cmd.example,
        premium: cmd.premium,
        limit: cmd.limit
      });
    }
    return groupByCategory(list);
  }
  getBeforeHandlers() {
    return this.beforeHandlers;
  }
}

export { CommandLoader };
