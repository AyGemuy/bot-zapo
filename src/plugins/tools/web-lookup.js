// @generated wudysoft-api — /api/tools/web/lookup (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/lookup","name":"web-lookup","params":["action","domain"],"required":["domain"],"primary":"domain","image":null,"title":"Web Lookup"};

export default {
  name: "web-lookup",
  aliases: ["weblookup"],
  description: "Web Lookup (API tools)",
  example: "web-lookup <domain>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
