// @generated wudysoft-api — /api/info/grow-garden
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/grow-garden","name":"grow-garden","versions":[1,2],"v":{"1":{"params":[],"required":[],"method":"get"},"2":{"params":[],"required":[],"method":"get","kind":"data","resp":["success","code","result"]}},"params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Grow Garden","kind":"data","resp":["success","code","result"]};

export default {
  name: "grow-garden",
  aliases: ["growgarden"],
  description: "Grow Garden (API info) · 2 versi",
  example: "grow-garden --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
