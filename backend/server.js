const fastify = require('fastify')();
const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

fastify.register(require('@fastify/websocket'));

fastify.register(async function (fastify) {
  fastify.get('/ws', { websocket: true }, (connection, req) => {
    console.log('Uporabnik povezan');

    connection.socket.on('message', async (message) => {
      // Prejmi tekst iz mobitela
      const userText = message.toString();
      
      // Pokliči GPT-4-mini (kot določeno v načrtu) 
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Si Max, energičen in zabaven fitnes trener." }, // Prompt-engine [cite: 15]
          { role: "user", content: userText }
        ],
      });

      const aiResponse = completion.choices[0].message.content;
      connection.socket.send(aiResponse);
    });
  });
});

fastify.listen({ port: 3000, host: '0.0.0.0' }, () => {
  console.log('Backend teče na portu 3000');
});