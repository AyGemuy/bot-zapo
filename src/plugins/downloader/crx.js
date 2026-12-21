// @generated wudysoft-api — /api/download/crx (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/crx","name":"crx","versions":[1,2],"v":{"1":{"params":["url"],"required":["url"],"kind":"data","resp":["file_name","result","error","originalInput"]},"2":{"params":["url"],"required":["url"],"resp":["source","ok","msg","originalInput"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Crx","resp":["source","ok","msg","originalInput"]};

export default {
  name: "crx",
  aliases: [],
  description: "Crx (API download) · 2 versi",
  example: "crx <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
