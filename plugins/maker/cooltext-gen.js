// @generated wudysoft-api — /api/maker/cooltext/gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/cooltext/gen",
  name: "cooltext-gen",
  params: ["id", "text"],
  required: ["id", "text"],
  primary: "id",
  image: null,
  title: "Cooltext Gen"
};

export default {
  name: "cooltext-gen",
  aliases: ["cooltextgen"],
  description: "Cooltext Gen (API maker)",
  example: "cooltext-gen <id>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
