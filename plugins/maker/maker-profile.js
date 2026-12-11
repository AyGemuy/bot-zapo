// @generated wudysoft-api — /api/maker/profile (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/profile",
  name: "maker-profile",
  versions: [1],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Profile"
};

export default {
  name: "maker-profile",
  aliases: ["makerprofile"],
  description: "Profile (API maker) · 1 versi",
  example: "maker-profile --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
