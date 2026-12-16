// @generated wudysoft-api — /api/maker/fansign/ustadz (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/fansign/ustadz",
  name: "fansign-ustadz",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Fansign Ustadz"
};

export default {
  name: "fansign-ustadz",
  aliases: ["fansignustadz"],
  description: "Fansign Ustadz (API maker)",
  example: "fansign-ustadz <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
