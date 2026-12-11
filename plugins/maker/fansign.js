// @generated wudysoft-api — /api/maker/fansign (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/fansign",
  name: "fansign",
  versions: [1],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Fansign"
};

export default {
  name: "fansign",
  aliases: [],
  description: "Fansign (API maker) · 1 versi",
  example: "fansign --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
