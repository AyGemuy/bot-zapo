// @generated wudysoft-api — /api/info/linktr (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/linktr",
  name: "linktr",
  params: ["input"],
  required: ["input"],
  primary: "input",
  image: null,
  title: "Linktr"
};

export default {
  name: "linktr",
  aliases: [],
  description: "Linktr (API info)",
  example: "linktr <input>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
