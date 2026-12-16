// @generated wudysoft-api — /api/tools/imggen
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/imggen",
  name: "imggen",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Imggen",
  kind: "data",
  resp: ["status", "result", "supported_modes"]
};

export default {
  name: "imggen",
  aliases: [],
  description: "Imggen (API tools)",
  example: "imggen",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
