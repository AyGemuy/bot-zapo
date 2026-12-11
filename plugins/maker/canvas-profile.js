// @generated wudysoft-api — /api/canvas/profile (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "canvas/profile",
  name: "canvas-profile",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Profile"
};

export default {
  name: "canvas-profile",
  aliases: ["canvasprofile"],
  description: "Profile (API canvas)",
  example: "canvas-profile",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
