// @generated wudysoft-api — /api/tools/hit/create
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/hit/create",
  name: "hit-create",
  params: ["sites"],
  required: [],
  primary: null,
  image: null,
  title: "Hit Create",
  kind: "text",
  resp: ["success", "response", "data"]
};

export default {
  name: "hit-create",
  aliases: ["hitcreate"],
  description: "Hit Create (API tools)",
  example: "hit-create",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
