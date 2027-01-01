// @generated wudysoft-api — /api/tools/web/scan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/scan","name":"web-scan","versions":[1,2],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Scan","resp":["error","msg","target"]};

export default {
  name: "web-scan",
  aliases: ["webscan"],
  description: "Web Scan (API tools) · 2 versi",
  example: "web-scan <url> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
