// @generated wudysoft-api — /api/tools/compiler
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/compiler",
  name: "compiler",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  params: ["code"],
  required: ["code"],
  primary: "code",
  image: null,
  title: "Compiler",
  kind: "text",
  resp: ["error", "available", "message", "output", "success", "language", "status", "result"]
};

export default {
  name: "compiler",
  aliases: [],
  description: "Compiler (API tools) · 10 versi",
  example: "compiler <code> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
