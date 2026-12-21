// @generated wudysoft-api — /api/download/save-tube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/save-tube","name":"save-tube","versions":[1,2,3],"v":{"1":{"params":["url"],"required":["url"],"kind":"text","resp":["status","data","message"]},"2":{"params":["url","host"],"required":[]},"3":{"params":["action","url"],"required":["url"],"actions":["download","info","cdn"],"resp":["action"]}},"params":["action","url"],"required":["url"],"actions":["download","info","cdn"],"primary":"url","image":null,"title":"Save Tube","resp":["action"]};

export default {
  name: "save-tube",
  aliases: [],
  description: "Save Tube (API download) · 3 versi",
  example: "save-tube <url> --v 3",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
