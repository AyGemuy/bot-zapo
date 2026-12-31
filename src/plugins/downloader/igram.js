// wudysoft-api (diedit manual) — /api/download/igram
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/igram","name":"igram","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Igram","kind":"data","resp":["success","error","output"]};

export default {
  name: "igram",
  aliases: [],
  description: "Igram (API download)",
  example: "igram <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true, // sumbernya berubah: server tidak mengembalikan link (tes 31 Des 2026)
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
