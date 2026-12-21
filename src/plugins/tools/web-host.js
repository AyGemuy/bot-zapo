// @generated wudysoft-api — /api/tools/web/host (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/host","name":"web-host","versions":[1],"v":{"1":{"params":["html"],"required":["html"]}},"params":["html"],"required":["html"],"primary":"html","image":null,"title":"Web Host"};

export default {
  name: "web-host",
  aliases: ["webhost"],
  description: "Web Host (API tools) · 1 versi",
  example: "web-host <html> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
