// @generated wudysoft-api — /api/maker/imgflip (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/imgflip",
  name: "imgflip",
  params: ["action", "id"],
  required: [],
  primary: "id",
  image: null,
  title: "Imgflip",
  resp: ["success", "memes"]
};

export default {
  name: "imgflip",
  aliases: [],
  description: "Imgflip (API maker)",
  example: "imgflip <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
