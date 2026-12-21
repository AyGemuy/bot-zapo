// @generated wudysoft-api — /api/anime/komik-cast (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/komik-cast","name":"komikcast","params":["action","query","page","url"],"required":[],"actions":["getHotUpdate","getProjectList","getKomik","getSearch","getDetails","getChapter"],"primary":"query","image":null,"title":"Komik Cast"};

export default {
  name: "komikcast",
  aliases: ["komik-cast"],
  description: "Komik Cast (API anime)",
  example: "komikcast <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
