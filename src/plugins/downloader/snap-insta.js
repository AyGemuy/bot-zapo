// wudysoft-api (diedit manual) — /api/download/snap-insta
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snap-insta","name":"snap-insta","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Snap Insta","kind":"data","resp":["success","error","output"]};

export default {
  name: "snap-insta",
  aliases: ["snapinsta"],
  description: "Snap Insta (API download)",
  example: "snap-insta <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true, // sumbernya berubah: server tidak mengembalikan link (tes 31 Des 2026)
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
