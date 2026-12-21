// @generated wudysoft-api — /api/download/snap-tube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snap-tube","name":"snaptube","params":["action","query","items","id","url","format","lyrics","subtitle"],"required":["action"],"actions":["search","batch","lyrics","subtitles","download","formats"],"primary":"query","image":null,"title":"Snap Tube","resp":["status","action"]};

export default {
  name: "snaptube",
  aliases: ["snap-tube"],
  description: "Snap Tube (API download)",
  example: "snaptube <query>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
