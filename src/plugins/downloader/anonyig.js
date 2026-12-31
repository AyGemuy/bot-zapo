// wudysoft-api (diedit manual) — /api/download/anonyig
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/anonyig","name":"anonyig","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Anonyig","kind":"data","resp":["success","error","output"]};

export default {
  name: "anonyig",
  aliases: [],
  description: "Anonyig (API download)",
  example: "anonyig <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true, // sumbernya berubah: server tidak mengembalikan link (tes 31 Des 2026)
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
