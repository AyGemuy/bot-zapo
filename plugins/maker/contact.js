// @generated wudysoft-api — /api/maker/contact (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/contact",
  name: "contact",
  versions: [1],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Contact"
};

export default {
  name: "contact",
  aliases: [],
  description: "Contact (API maker) · 1 versi",
  example: "contact --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
