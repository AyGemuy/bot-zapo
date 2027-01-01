// @generated wudysoft-api — /api/download/save-tube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/save-tube","name":"save-tube","versions":[1,2,3],"params":["url","host","action"],"required":["url"],"actions":["download","info","cdn"],"options":{"action":["download","info","cdn"]},"primary":"url","image":null,"title":"Save Tube","kind":"text","resp":["status","data","message","action"]};

export default {
  name: "save-tube",
  aliases: [],
  description: "Save Tube (API download) · 3 versi",
  example: "save-tube <url> --v 3",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
