// @generated wudysoft-api — /api/maker/quotly (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/quotly",
  name: "quotly",
  versions: [1, 2],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Quotly"
};

export default {
  name: "quotly",
  aliases: [],
  description: "Quotly (API maker) · 2 versi",
  example: "quotly --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
