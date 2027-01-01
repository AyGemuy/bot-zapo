// @generated wudysoft-api — /api/tools/web/html (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/html","name":"web-html","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Html"};

export default {
  name: "web-html",
  aliases: ["webhtml"],
  description: "Web Html (API tools) · 19 versi",
  example: "web-html <url> --v 19",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
