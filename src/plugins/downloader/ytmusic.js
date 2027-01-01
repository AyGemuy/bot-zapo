// @generated wudysoft-api — /api/download/ytmusic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/ytmusic","name":"ytmusic","params":["action","q","count","raw"],"required":["action"],"actions":["search","song","artist","album","playlist","stream","download","charts","home","status"],"options":{"action":["search","song","artist","album","playlist","stream","download","charts","home","status"]},"primary":"q","image":null,"title":"Ytmusic","resp":["action"]};

export default {
  name: "ytmusic",
  aliases: [],
  description: "Ytmusic (API download)",
  example: "ytmusic <q>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
