// @generated wudysoft-api — /api/tools/terabox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/terabox","name":"tools-terabox","params":["action","quality","url"],"required":["action"],"actions":["info","list","download","stream"],"options":{"action":["info","list","download","stream"],"quality":["480","720","1080"]},"primary":"url","image":null,"title":"Terabox","resp":["action"]};

export default {
  name: "tools-terabox",
  aliases: ["toolsterabox"],
  description: "Terabox (API tools)",
  example: "tools-terabox <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
