// @generated wudysoft-api — /api/anime/komik-cast (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/komik-cast","name":"komik-cast","params":["action","query","page","url"],"required":[],"actions":["getHotUpdate","getProjectList","getKomik","getSearch","getDetails","getChapter"],"options":{"action":["getHotUpdate","getProjectList","getKomik","getSearch","getDetails","getChapter"]},"primary":"query","image":null,"title":"Komik Cast"};

export default {
  name: "komik-cast",
  aliases: ["komikcast"],
  description: "Komik Cast (API anime)",
  example: "komik-cast <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
