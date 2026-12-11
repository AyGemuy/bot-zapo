// @generated wudysoft-api — /api/anime/shuushuu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/shuushuu",
  name: "shuushuu",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Shuushuu"
};

export default {
  name: "shuushuu",
  aliases: [],
  description: "Shuushuu (API anime)",
  example: "shuushuu",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
