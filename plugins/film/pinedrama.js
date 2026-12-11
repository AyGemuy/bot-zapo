// @generated wudysoft-api — /api/film/pinedrama (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/pinedrama",
  name: "pinedrama",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Pinedrama",
  resp: ["status", "action", "value"]
};

export default {
  name: "pinedrama",
  aliases: [],
  description: "Pinedrama (API film)",
  example: "pinedrama",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
