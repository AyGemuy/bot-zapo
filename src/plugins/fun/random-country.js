// @generated wudysoft-api — /api/random/country (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/country",
  name: "random-country",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Country"
};

export default {
  name: "random-country",
  aliases: ["randomcountry"],
  description: "Country (API random)",
  example: "random-country",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
