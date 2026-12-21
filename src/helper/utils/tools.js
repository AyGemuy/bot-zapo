import { defaultInventory, ensure as rpgEnsure, expNeeded } from "@/rpg/core.js";
import axios from "axios";
import { delay as zDelay } from "zapo-js";

import { app } from "@/core/state.js";

import { autobind } from "@/helper/autobind.js";
// bawaan zapo-js
const delay = zDelay;
/** tools: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class ToolsService {
  constructor() {
    autobind(this, ["Stringify", "getTime", "runtime", "getBuffer", "font", "newUser", "makeJid", "ensureUser", "getExpNeeded"]);
  }

  Stringify(data, { space = 2, sort = false, filter = null } = {}) {
    const cache = new Set();
    try {
      return JSON.stringify(
        data,
        (key, value) => {
          if (filter && Array.isArray(filter)) {
            if (key && !filter.includes(key)) return undefined;
          }
          if (typeof value === "object" && value !== null) {
            if (cache.has(value)) return "[Circular]";
            cache.add(value);
            if (sort) {
              return Object.keys(value)
                .sort()
                .reduce((acc, k) => {
                  acc[k] = value[k];
                  return acc;
                }, {});
            }
          }
          return value;
        },
        space
      );
    } catch (err) {
      return `Stringify Error: ${err.message}`;
    } finally {
      cache.clear();
    }
  }

  getTime(timezone = "Asia/Jakarta", format = {}) {
    try {
      return new Date().toLocaleString("id-ID", {
        timeZone: timezone,
        hour12: false,
        weekday: format.weekday || "long",
        year: format.year || "numeric",
        month: format.month || "long",
        day: format.day || "numeric",
        hour: format.hour || "2-digit",
        minute: format.minute || "2-digit",
        second: format.second || "2-digit"
      });
    } catch {
      return "Invalid Timezone";
    }
  }

  runtime(seconds) {
    seconds = Number(seconds);
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return [d ? `${d} Hari` : "", h ? `${h} Jam` : "", m ? `${m} Menit` : "", s ? `${s} Detik` : ""]
      .filter(Boolean)
      .join(" ");
  }

  async getBuffer(url, options = {}) {
    try {
      const res = await axios({
        method: "get",
        url,
        headers: {
          DNT: 1,
          "Upgrade-Insecure-Request": 1
        },
        ...options,
        responseType: "arraybuffer"
      });
      return res.data;
    } catch {
      throw new Error("Failed to fetch buffer");
    }
  }

  font(text = "", type = "smallcaps") {
    const fonts = {
      smallcaps: {
        a: "𝗔",
        b: "𝗕",
        c: "𝗖",
        d: "𝗗",
        e: "𝗘",
        f: "𝗙",
        g: "𝗚",
        h: "𝗛",
        i: "𝗜",
        j: "𝗝",
        k: "𝗞",
        l: "𝗟",
        m: "𝗠",
        n: "𝗡",
        o: "𝗢",
        p: "𝗣",
        q: "𝗤",
        r: "𝗥",
        s: "𝗦",
        t: "𝗧",
        u: "𝗨",
        v: "𝗩",
        w: "𝗪",
        x: "𝗫",
        y: "𝗬",
        z: "𝗭"
      },
      bold: {
        a: "𝗔",
        b: "𝗕",
        c: "𝗖",
        d: "𝗗",
        e: "𝗘",
        f: "𝗙",
        g: "𝗚",
        h: "𝗛",
        i: "𝗜",
        j: "𝗝",
        k: "𝗞",
        l: "𝗟",
        m: "𝗠",
        n: "𝗡",
        o: "𝗢",
        p: "𝗣",
        q: "𝗤",
        r: "𝗥",
        s: "𝗦",
        t: "𝗧",
        u: "𝗨",
        v: "𝗩",
        w: "𝗪",
        x: "𝗫",
        y: "𝗬",
        z: "𝗭"
      },
      monospace: {
        a: "𝚊",
        b: "𝚋",
        c: "𝚌",
        d: "𝚍",
        e: "𝚎",
        f: "𝚏",
        g: "𝚐",
        h: "𝚑",
        i: "𝚒",
        j: "𝚓",
        k: "𝚔",
        l: "𝚕",
        m: "𝚖",
        n: "𝚗",
        o: "𝚘",
        p: "𝚙",
        q: "𝚚",
        r: "𝚛",
        s: "𝚜",
        t: "𝚝",
        u: "𝚞",
        v: "𝚟",
        w: "𝚠",
        x: "𝚡",
        y: "𝚢",
        z: "𝚣"
      },
      bubble: {
        a: "ⓐ",
        b: "ⓑ",
        c: "ⓒ",
        d: "ⓓ",
        e: "ⓔ",
        f: "ⓕ",
        g: "ⓖ",
        h: "ⓗ",
        i: "ⓘ",
        j: "ⓙ",
        k: "ⓚ",
        l: "ⓛ",
        m: "ⓜ",
        n: "ⓝ",
        o: "ⓞ",
        p: "ⓟ",
        q: "ⓠ",
        r: "ⓡ",
        s: "ⓢ",
        t: "ⓣ",
        u: "ⓤ",
        v: "ⓥ",
        w: "ⓦ",
        x: "ⓧ",
        y: "ⓨ",
        z: "ⓩ"
      }
    };
    const map = fonts[type] || fonts.smallcaps;
    return text
      .split("")
      .map(c => {
        const lower = c.toLowerCase();
        return map[lower] || c;
      })
      .join("");
  }

  newUser(name) {
    return {
      name: name || "User",
      ownerAcces: false,
      premium: {
        status: false,
        expiredAt: null
      },
      limit: 20,
      level: 1,
      exp: 0,
      hp: 100,
      hpMax: 100,
      mana: 50,
      manaMax: 50,
      atk: 10,
      def: 5,
      money: 1e5,
      mcoin: 0,
      equipped: {
        weapon: null,
        armor: null
      },
      inventory: defaultInventory(),
      cooldown: {
        daily: 0,
        adventure: 0,
        mine: 0,
        fish: 0,
        rest: 0
      },
      createdAt: Date.now()
    };
  }

  makeJid(input) {
    const clean = input.replaceAll(/\D/g, "").replace(/^0/, "62");
    return clean.includes("@s.whatsapp.net") ? clean : `${clean}@s.whatsapp.net`;
  }

  ensureUser(jid, name) {
    if (!app.db) return;
    app.db.user[jid] ||= this.newUser(name);
    const u = app.db.user[jid];
    u.premium ||= {
      status: false,
      expiredAt: null
    };
    rpgEnsure(u);
    u.limit ??= 20;
    u.cooldown ||= {
      daily: 0,
      adventure: 0,
      mine: 0,
      fish: 0,
      rest: 0
    };
  }

  getExpNeeded(level) {
    return expNeeded(level);
  }
}
const toolsService = new ToolsService();
const Stringify = toolsService.Stringify;
const getTime = toolsService.getTime;
const runtime = toolsService.runtime;
const getBuffer = toolsService.getBuffer;
const font = toolsService.font;
const newUser = toolsService.newUser;
const makeJid = toolsService.makeJid;
const ensureUser = toolsService.ensureUser;
const getExpNeeded = toolsService.getExpNeeded;


export {
  delay,
  Stringify,
  getTime,
  runtime,
  getBuffer,
  font,
  newUser,
  makeJid,
  ensureUser,
  getExpNeeded
};

export { toolsService };
