# EcoGrid Lab — Muqobil Energiya Manbalari Playground

Muqobil energiya manbalarini (Quyosh, Shamol, Gidro, Geotermal, Biomassa) va 24-soatlik shahar elektr tarmog'i + batareya saqlash tizimini (BESS) real vaqtda sinab ko'rish uchun interaktiv ta'limiy playground.

## Imkoniyatlar
- **5 ta muqobil energiya simulyatori** (real fizik formulalar va jonli SVG animatsiyalar bilan):
  - **Quyosh (Solar PV):** nurlanish, panel maydoni, og'ish burchagi, harorat koeffitsienti va bulutlilik.
  - **Shamol (Wind Turbine):** Betz limiti ($C_p = 0.42$), kubik tezlik qonuni ($v^3$), cut-in (`3 m/s`) va bo'ron tormozi (`> 25 m/s`).
  - **Gidro (Hydroelectric):** $P = \eta \rho g Q H$.
  - **Geotermal:** yer osti harorati, oqim tezligi va Karno limiti.
  - **Biomassa:** qishloq xo'jaligi chiqindilari, biogaz va yog'och granulalari.
- **24-Soatlik Shahar Tarmog'i Simulyatori:** generatsiya, shahar talabi, batareya zaryadi (SoC %) va elektr uzilishlarini tahlil qilish.
- **Amaliy Tajribalar (Lab Challenges):** o'quvchilar uchun interaktiv topshiriqlar va avtomatik tekshiruv.
- **Ikki tilli interfeys:** O'zbekcha (`UZ`) va Inglizcha (`EN`).

## Ishga tushirish

```bash
npm install
npm test
npm run build
npm run dev
```
