// @generated wudysoft-api — /api/download/9xbuddy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/9xbuddy","name":"9xbuddy","versions":[1,2],"v":{"1":{"params":["url"],"required":["url"],"kind":"data","resp":["success","selected","selected_format","url","size","base64","buffer","error"]},"2":{"params":["url"],"required":["url"],"resp":["media","info"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"9xbuddy","resp":["media","info"]};

export default {
  name: "9xbuddy",
  aliases: [],
  description: "9xbuddy (API download) · 2 versi",
  example: "9xbuddy <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
