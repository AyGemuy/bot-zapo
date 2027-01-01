// @generated wudysoft-api — /api/download/ythub (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/ythub","name":"ythub","params":["action","url","raw"],"required":["action"],"actions":["info","download","start","status","cancel","health","tools","limits"],"options":{"action":["info","download","start","status","cancel","health","tools","limits"]},"primary":"url","image":null,"title":"Ythub","resp":["action"]};

export default {
  name: "ythub",
  aliases: [],
  description: "Ythub (API download)",
  example: "ythub <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
