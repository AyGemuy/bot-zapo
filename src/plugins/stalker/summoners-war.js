// @generated wudysoft-api — /api/stalker/summoners-war (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/summoners-war","name":"summoners-war","params":["action","region"],"required":["action"],"actions":["locations","region","version_info","version","server_status","check_login_block","guest_login","hub_login","visit_friend","wizard_info","player","lobby_info","lobby_log","rtpvp_list","rtpvp_data","gateway"],"options":{"action":["locations","region","version_info","version","server_status","check_login_block","guest_login","hub_login","visit_friend","wizard_info","player","lobby_info","lobby_log","rtpvp_list","rtpvp_data","gateway"]},"primary":null,"image":null,"title":"Summoners War","resp":["action"]};

export default {
  name: "summoners-war",
  aliases: ["summonerswar"],
  description: "Summoners War (API stalker)",
  example: "summoners-war",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
