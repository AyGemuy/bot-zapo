// @generated wudysoft-api — /api/download/realy2mate (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/realy2mate","name":"realy2mate","params":["action","url","v","type","raw"],"required":["action"],"actions":["resolve","search","playlist","video_info","app_policy","check_blocked","allowed_features","vpn_status","pricing","platforms","formats"],"options":{"action":["resolve","search","playlist","video_info","app_policy","check_blocked","allowed_features","vpn_status","pricing","platforms","formats"]},"primary":"url","image":null,"title":"Realy2mate","resp":["action"]};

export default {
  name: "realy2mate",
  aliases: [],
  description: "Realy2mate (API download)",
  example: "realy2mate <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
