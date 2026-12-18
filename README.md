# EcoGrid Lab 2.0 — Muqobil Energiya Manbalari Playground

Muqobil energiya manbalarini (**Quyosh, Shamol, Gidro, Geotermal, Biomassa**) hamda **24-soatlik Aqlli Shahar Tarmog'i + Batareya Saqlash Tizimi (BESS)** ni real vaqtda sinab ko'rish uchun to'liq interaktiv laboratoriya.

🌐 **Jonli Demo (GitHub Pages):** https://omadify.github.io/alternative-energy-playground/

## Asosiy Imkoniyatlar
- **Jonli Microgrid Topologiya (Live Hub):** 24-soatlik o'ynatish/pauza (Play/Pause), kun-tun o'tishi, barcha 5 ta stansiyadan shahar tarmog'i va batareyaga oqib o'tayotgan quvvat chiziqlari animatsiyasi.
- **5 ta fizik simulyator:**
  - **Quyosh (Solar PV):** faslga mos optimal burchak (`cos(θ - θ_opt)`), harorat koeffitsienti (`-0.4%/°C`), bulutlilik va FIK.
  - **Shamol (Wind Turbine):** Betz limiti ($C_p = 0.42$), kubik tezlik qonuni ($v^3$), `cut-in` (`3 m/s`), nominal rejim va bo'ron himoya tormozi (`> 25 m/s`).
  - **Gidro (GES):** $P = \eta \rho g Q H$.
  - **Geotermal:** yer osti issiqligi va Karno nazariy chegarasi (`≤ 65% Carnot`).
  - **Biomassa:** qishloq xo'jaligi chiqindisi, biogaz va yog'och granulasi.
- **O'zbekiston Hududiy va Iqlim Ssenariylari:** Toshkent Aqlli Miksi, Navoiy Quyosh Cho'li, Qoraqalpog'iston Shamol Koridori, Norin Tog' Daryosi GES, Qishki Bo'ron Sinovi.
- **24-Soatlik Stacked Grafik va Taqqoslash Matritsasi:** Manbalar ulushi (Donut), LCOE (`$/MWh`), CO₂ (`g/kWh`), Capacity Factor va o'zini oqlash muddati.
- **5 ta Amaliy Tajriba (Lab Challenges)** + **Markdown Hisobot Eksporti** + **UZ / EN** til almashtirish.

## Mahalliy ishga tushirish

```bash
npm install
npm test
npm run build
npm run dev
```
