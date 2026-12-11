// @generated wudysoft-api — /api/maker/artemis (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/artemis",
  name: "artemis",
  params: ["name"],
  required: ["name"],
  primary: "name",
  image: null,
  title: "Artemis"
};

export default {
  name: "artemis",
  aliases: [],
  description: "Artemis (API maker)",
  example: "artemis <name>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
