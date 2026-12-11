// @generated wudysoft-api — /api/tools/upload
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/upload",
  name: "tools-upload",
  params: ["host"],
  required: [],
  primary: null,
  image: null,
  title: "Upload",
  kind: "data",
  resp: [
    "hosts",
    "result",
    "name",
    "host",
    "valid",
    "error",
    "length",
    "formatted",
    "mime",
    "ext",
    "preview"
  ]
};

export default {
  name: "tools-upload",
  aliases: ["toolsupload"],
  description: "Upload (API tools)",
  example: "tools-upload",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
