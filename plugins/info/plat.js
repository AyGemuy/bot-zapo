// @generated wudysoft-api — /api/info/plat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/plat",
  name: "plat",
  params: ["depan", "nomor", "belakang"],
  required: ["depan", "nomor", "belakang"],
  primary: "depan",
  image: null,
  title: "Plat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "plat",
  aliases: [],
  description: "Plat (API info)",
  example: "plat <depan>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
