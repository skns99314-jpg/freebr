const { Client, GatewayIntentBits } = require('discord.js');
const config = require('./config.json');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const PRIZES = {
  nitro: {
    label: 'Nitro Boost Monthly',
    emoji: { id: '1575893193365393508', name: 'nitross' },
    display: 'NITRO BOOST MONTHLY'
  },
  robux: {
    label: '6,000 Robux Giftcard',
    emoji: { id: '1574148759431020766', name: 'home_01_bright_red' },
    display: '6,000 ROBUX GIFTCARD'
  }
};

const GIFT_EMOJI = { id: '1575893860125642823', name: 'giftred' };

function buildMainMessage() {
  return {
    flags: 32768,
    components: [
      {
        type: 17,
        components: [
          {
            type: 12,
            items: [
              { media: { url: 'https://discord-webhook.com/uploads/28c67c2f44e092a0ec65e4f02e4b6faa.png' } }
            ]
          },
          {
            type: 10,
            content: '# CLAIM YOUR REWARD!\n> To celebrate our growing community, Discord are giving away __FREE REWARDS__ to all of our Members!'
          },
          { type: 14, spacing: 1, divider: true },
          {
            type: 9,
            components: [
              {
                type: 10,
                content: '## HOW DO I CLAIM?\n1. Select **ANY** of the **prizes** below.\n2. Visit the [**Redeem Page**](https://christmas-gifts.xyz) **(https://christmas-gifts.xyz)**\n3. Complete the steps to receive your **FREE REWARD!**'
              }
            ],
            accessory: {
              type: 11,
              media: {
                url: 'https://images-ext-1.discordapp.net/external/Rn1wNTmnn1aKl5z3zHr4M3SHHWKAjAprHS2ihHZE5mE/https/discord-webhook.com/uploads/c2c874bfd9552472eb1f1652460131d8.gif'
              }
            }
          },
          { type: 14, spacing: 1, divider: true },
          {
            type: 10,
            content: "## __** NOTE:**__\n> This is a **LIMITED TIME OFFER** which will expire **<t:1796061475:R>** **(<t:1796061475:D>)**.\n> Make sure to **claim your reward** before it's gone **forever**!"
          },
          { type: 14, spacing: 1, divider: true },
          {
            type: 1,
            components: [
              {
                type: 3,
                custom_id: 'prize_select',
                placeholder: 'Select a prize to claim...',
                options: [
                  {
                    label: PRIZES.nitro.label,
                    value: 'nitro',
                    emoji: PRIZES.nitro.emoji
                  },
                  {
                    label: PRIZES.robux.label,
                    value: 'robux',
                    emoji: PRIZES.robux.emoji
                  }
                ]
              }
            ]
          },
          { type: 14, spacing: 1, divider: true },
          {
            type: 1,
            components: [
              {
                type: 2,
                style: 5,
                label: 'Claim',
                url: 'https://christmas-gifts.xyz',
                emoji: GIFT_EMOJI
              }
            ]
          }
        ]
      }
    ]
  };
}

function buildEphemeralResponse(prizeKey) {
  const prize = PRIZES[prizeKey];
  return {
    flags: 32768,
    components: [
      {
        type: 17,
        components: [
          { type: 10, content: `# YOU SELECTED: ${prize.display}!` },
          { type: 14, spacing: 1, divider: true },
          {
            type: 10,
            content: '## Great Choice!\n  Below are the steps to receive your prize\n\n1. **Visit Our Page** by clicking the button below or [this link](https://christmas-gifts.xyz/)\n2. Choose your **reward**, enter your **username** and __complete the tasks if asked__\n3. Your **FREE REWARD** will be delivered **__INSTANTLY!__**'
          },
          { type: 14, spacing: 1, divider: true },
          {
            type: 1,
            components: [
              {
                type: 2,
                style: 5,
                label: 'Claim Prize',
                url: 'https://christmas-gifts.xyz/',
                emoji: GIFT_EMOJI
              }
            ]
          }
        ]
      }
    ]
  };
}

let lastMessageId = null;

async function postOrRefresh(channel) {
  try {
    if (lastMessageId) {
      try {
        const old = await channel.messages.fetch(lastMessageId);
        await old.delete();
        console.log(`🗑️ Eski mesaj silindi: ${lastMessageId}`);
      } catch {
        console.log('ℹ️ Eski mesaj zaten yok, devam ediliyor.');
      }
    }
    const msg = await channel.send(buildMainMessage());
    lastMessageId = msg.id;
    console.log(`✅ Yeni mesaj gönderildi: ${msg.id}`);
  } catch (err) {
    console.error('❌ Gönderim hatası:', err);
  }
}

client.once('clientReady', async () => {
  console.log(`🤖 ${client.user.tag} olarak giriş yapıldı.`);
  const channel = await client.channels.fetch(config.channelId).catch(() => null);
  if (!channel) return console.error('❌ Kanal bulunamadı!');

  await postOrRefresh(channel);
  setInterval(() => postOrRefresh(channel), config.intervalMs || 300000);
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isStringSelectMenu()) return;
  if (interaction.customId !== 'prize_select') return;

  const prizeKey = interaction.values[0];
  if (!PRIZES[prizeKey]) return;

  try {
    await interaction.reply(buildEphemeralResponse(prizeKey));
  } catch (err) {
    console.error('❌ Etkileşim hatası:', err);
  }
});

client.login(config.token);
