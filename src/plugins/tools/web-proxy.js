// @generated wudysoft-api — /api/tools/web/proxy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/proxy","name":"web-proxy","versions":[1,2,3,4,5,6,7,8,9],"v":{"1":{"params":["url","host"],"required":["url"],"method":"get"},"2":{"params":["url","server","link"],"required":["link"]},"3":{"params":["url"],"required":["url"]},"4":{"params":["url"],"required":["url"]},"5":{"params":["url"],"required":["url"]},"6":{"params":["url","body","headers"],"required":["url"]},"7":{"params":["url"],"required":["url"]},"8":{"params":["url","location"],"required":["url"]},"9":{"params":["url"],"required":["url"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Proxy"};

export default {
  name: "web-proxy",
  aliases: ["webproxy"],
  description: "Web Proxy (API tools) · 9 versi",
  example: "web-proxy <url> --v 9",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
