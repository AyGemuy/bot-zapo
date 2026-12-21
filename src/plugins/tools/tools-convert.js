// @generated wudysoft-api — /api/tools/convert (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/convert","name":"tools-convert","versions":[1,2,3],"v":{"1":{"params":["media"],"required":["media"],"resp":["error"]},"2":{"params":["media"],"required":["media"],"resp":["error"]},"3":{"params":["media"],"required":["media"],"resp":["error"]}},"params":["media"],"required":["media"],"primary":"media","image":null,"title":"Convert","resp":["error"]};

export default {
  name: "tools-convert",
  aliases: ["toolsconvert"],
  description: "Convert (API tools) · 3 versi",
  example: "tools-convert <media> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
