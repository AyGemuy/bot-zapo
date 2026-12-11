// @generated wudysoft-api — /api/tools/ampang-pedia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ampang-pedia",
  name: "ampang-pedia",
  params: ["type", "action", "params"],
  required: ["type"],
  primary: "type",
  image: null,
  title: "Ampang Pedia"
};

export default {
  name: "ampang-pedia",
  aliases: ["ampangpedia"],
  description: "Ampang Pedia (API tools)",
  example: "ampang-pedia <type>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
