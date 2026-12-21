// @generated wudysoft-api — /api/anime/gogo-anime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/gogo-anime","name":"gogo-anime","params":["action","name","page","episode"],"required":[],"method":"get","primary":"name","image":null,"title":"Gogo Anime"};

export default {
  name: "gogo-anime",
  aliases: ["gogoanime"],
  description: "Gogo Anime (API anime)",
  example: "gogo-anime <name>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
