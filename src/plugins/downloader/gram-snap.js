// wudysoft-api (diedit manual) — /api/download/gram-snap
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/gram-snap","name":"gram-snap","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Gram Snap","kind":"data","resp":["success","error","output"]};

export default {
  name: "gram-snap",
  aliases: ["gramsnap"],
  description: "Gram Snap (API download)",
  example: "gram-snap <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true, // sumbernya berubah: server tidak mengembalikan link (tes 31 Des 2026)
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
