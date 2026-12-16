// @generated wudysoft-api — /api/random/some (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/some",
  name: "some",
  params: ["type", "query"],
  required: ["type", "query"],
  primary: "type",
  image: null,
  title: "Some"
};

export default {
  name: "some",
  aliases: [],
  description: "Some (API random)",
  example: "some <type>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
