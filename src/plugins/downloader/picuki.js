// wudysoft-api (diedit manual) — /api/download/picuki
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/picuki","name":"picuki","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Picuki","kind":"data","resp":["success","error","output"]};

export default {
  name: "picuki",
  aliases: [],
  description: "Picuki (API download)",
  example: "picuki <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true, // sumbernya berubah: server tidak mengembalikan link (tes 31 Des 2026)
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
