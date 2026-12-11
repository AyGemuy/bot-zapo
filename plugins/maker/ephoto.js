// @generated wudysoft-api — /api/maker/ephoto (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/ephoto",
  name: "ephoto",
  params: ["action"],
  required: ["action"],
  actions: ["search", "check", "create"],
  primary: null,
  image: null,
  title: "Ephoto"
};

export default {
  name: "ephoto",
  aliases: [],
  description: "Ephoto (API maker)",
  example: "ephoto",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
