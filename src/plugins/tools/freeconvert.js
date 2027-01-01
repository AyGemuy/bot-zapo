// @generated wudysoft-api — /api/tools/freeconvert (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/freeconvert","name":"freeconvert","params":["action","url","to","raw"],"required":["action"],"actions":["convert","compress","merge","merge_pdf","formats","advanced_options","limits","tools","catalog","app_info"],"options":{"action":["convert","compress","merge","merge_pdf","formats","advanced_options","limits","tools","catalog","app_info"]},"primary":"url","image":null,"title":"Freeconvert","resp":["action"]};

export default {
  name: "freeconvert",
  aliases: [],
  description: "Freeconvert (API tools)",
  example: "freeconvert <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
