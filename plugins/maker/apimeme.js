// @generated wudysoft-api — /api/maker/apimeme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/apimeme",
  name: "apimeme",
  params: ["id", "top", "bottom"],
  required: ["id"],
  primary: "id",
  image: null,
  title: "Apimeme"
};

export default {
  name: "apimeme",
  aliases: [],
  description: "Apimeme (API maker)",
  example: "apimeme <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
