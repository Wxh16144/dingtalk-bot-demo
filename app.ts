import axios from 'axios';
import assert from 'node:assert';
import dotenv from 'dotenv';
import crypto from 'node:crypto';

dotenv.config();

function main() {
  const token = process.env.DINGTALK_TOKEN;
  const secret = process.env.DINGTALK_SECRET;

  assert(token, 'DINGTALK_TOKEN is required');
  assert(secret, 'DINGTALK_SECRET is required');


  const searchParams = new URLSearchParams({
    access_token: token,
    timestamp: Date.now().toString(),
  });

  /**
    * 将时间戳 timestamp 和密钥 secret 当做签名字符串，
    * 使用HmacSHA256算法计算签名，然后进行Base64 encode，最后再把签名参数再进行urlEncode，得到最终的签名（需要使用UTF-8字符集）。
    * @see: https://open.dingtalk.com/document/robots/customize-robot-security-settings
    */
  const stringToSign = `${searchParams.get('timestamp')}\n${secret}`;
  const sign = crypto.createHmac('sha256', secret).update(stringToSign).digest('base64');
  searchParams.set('sign', sign);

  const url = new URL(`https://oapi.dingtalk.com/robot/send?${searchParams.toString()}`);
  axios.post(url.toString(), {
    msgtype: 'markdown',
    markdown: {
      title: 'Hello from DingTalk Bot',
      text: `
# Hello from DingTalk Bot
This is a message sent using **DingTalk Robot API** with _markdown_ format.

- Item 1
- Item 2
- Item 3

[Visit DingTalk](https://www.dingtalk.com/)
      `.trim(),
    }
  })
    .then(response => {
      console.log('Message sent successfully:', response.data);
    })
    .catch(error => {
      console.error('Error sending message:', error);
    });
}


if (require.main === module) {
  main();
}