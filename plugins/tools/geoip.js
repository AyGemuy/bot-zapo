// @generated wudysoft-api — /api/tools/geoip (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/geoip",
  name: "geoip",
  params: ["ip"],
  required: ["ip"],
  primary: "ip",
  image: null,
  title: "Geoip"
};

export default {
  name: "geoip",
  aliases: [],
  description: "Geoip (API tools)",
  example: "geoip <ip>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
