// @generated wudysoft-api — /api/download/tikwm (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/tikwm","name":"tikwm","params":["action","url","query","region"],"required":[],"primary":"url","image":null,"title":"Tikwm"};

export default {
  name: "tikwm",
  aliases: [],
  description: "Tikwm (API download)",
  example: "tikwm <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
