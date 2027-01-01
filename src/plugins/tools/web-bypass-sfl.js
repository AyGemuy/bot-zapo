// @generated wudysoft-api — /api/tools/web/bypass/sfl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass/sfl","name":"web-bypass-sfl","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Bypass Sfl","resp":["linkGo"]};

export default {
  name: "web-bypass-sfl",
  aliases: ["webbypasssfl"],
  description: "Web Bypass Sfl (API tools)",
  example: "web-bypass-sfl <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
