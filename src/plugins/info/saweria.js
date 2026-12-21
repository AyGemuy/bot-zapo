// @generated wudysoft-api — /api/info/saweria
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/saweria","name":"saweria","versions":[1,2],"v":{"1":{"params":["email","password","otp","page","pageSize","fromDate","period","streamKey","action"],"required":[],"actions":["login","logout","balance","availableBalance","transactions","milestoneProgress","leaderboard","vote","fakeDonation","setStreamKey","getStreamKey","donations"],"kind":"text","resp":["success","user","message","balance","availableBalance","transactions","milestoneProgress","leaderboard","vote","streamKey"]},"2":{"params":["action","session","email","password","amount","msg","id","url","token","username","message","payment_url","pay_amount","pay_message","transaction_id","page"],"required":[],"actions":["login","create_qr","cek_pay","register","get_user","get_saweria","set_token","set_saweria","create_payment","send_payment","status","get_balance","get_transaction"],"kind":"text","resp":["status","msg","token","user_id","session","error","rawHtml","message","success","data"]}},"params":["action","session","email","password","amount","msg","id","url","token","username","message","payment_url","pay_amount","pay_message","transaction_id","page"],"required":[],"actions":["login","create_qr","cek_pay","register","get_user","get_saweria","set_token","set_saweria","create_payment","send_payment","status","get_balance","get_transaction"],"primary":"url","image":null,"title":"Saweria","kind":"text","resp":["status","msg","token","user_id","session","error","rawHtml","message","success","data"]};

export default {
  name: "saweria",
  aliases: [],
  description: "Saweria (API info) · 2 versi",
  example: "saweria <url> --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
