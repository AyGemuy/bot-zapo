// @generated wudysoft-api — /api/maker/fake (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/fake",
  name: "fake",
  versions: [1],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Fake"
};

export default {
  name: "fake",
  aliases: [],
  description: "Fake (API maker) · 1 versi",
  example: "fake --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
