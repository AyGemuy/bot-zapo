// @generated wudysoft-api — /api/info/singulario
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/singulario",
  name: "singulario",
  params: ["action", "location", "latitude", "longitude", "fromMap", "premium"],
  required: ["action"],
  actions: ["search", "weather"],
  primary: null,
  image: null,
  title: "Singulario",
  kind: "data",
  resp: ["results", "weather"]
};

export default {
  name: "singulario",
  aliases: [],
  description: "Singulario (API info)",
  example: "singulario",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
