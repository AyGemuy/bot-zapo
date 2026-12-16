// @generated wudysoft-api — /api/maker/zombie (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/zombie",
  name: "zombie",
  versions: [1, 2],
  params: ["imageUrl"],
  required: ["imageUrl"],
  primary: null,
  image: "imageUrl",
  title: "Zombie"
};

export default {
  name: "zombie",
  aliases: [],
  description: "Zombie (API maker) · 2 versi",
  example: "zombie --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
