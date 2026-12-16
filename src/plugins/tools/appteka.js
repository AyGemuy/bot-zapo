// @generated wudysoft-api — /api/apps/appteka
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/appteka",
  name: "appteka",
  params: ["type"],
  required: ["type"],
  primary: "type",
  image: null,
  title: "Appteka",
  kind: "data",
  resp: ["success", "code", "result"]
};

export default {
  name: "appteka",
  aliases: [],
  description: "Appteka (API apps)",
  example: "appteka <type>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
