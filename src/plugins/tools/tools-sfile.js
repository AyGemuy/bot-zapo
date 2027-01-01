// @generated wudysoft-api — /api/tools/sfile (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/sfile","name":"tools-sfile","params":["action","q","page","raw","filename"],"required":["action"],"actions":["search","latest","trends","category","user_files","detail","download_url","download","upload"],"options":{"action":["search","latest","trends","category","user_files","detail","download_url","download","upload"]},"primary":"q","image":null,"title":"Sfile","resp":["action"]};

export default {
  name: "tools-sfile",
  aliases: ["toolssfile"],
  description: "Sfile (API tools)",
  example: "tools-sfile <q>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
