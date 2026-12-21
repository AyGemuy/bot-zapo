// @generated wudysoft-api — /api/apps/play-mods (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/play-mods","name":"play-mods","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Play Mods"};

export default {
  name: "play-mods",
  aliases: ["playmods"],
  description: "Play Mods (API apps)",
  example: "play-mods <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
