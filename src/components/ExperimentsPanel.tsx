import React from 'react';
import { CheckCircle2, FlaskConical } from 'lucide-react';
import {
  AllParams,
  calculateWind,
  SystemSummary,
} from '../engine/energyPhysics';
import { Lang } from '../i18n/translations';

interface ExperimentsPanelProps {
  lang: Lang;
  params: AllParams;
  summary: SystemSummary;
  onJumpToGrid: () => void;
}

interface Challenge {
  id: string;
  titleUz: string;
  titleEn: string;
  goalUz: string;
  goalEn: string;
  hintUz: string;
  hintEn: string;
  check: (p: AllParams, s: SystemSummary) => boolean;
}

const CHALLENGES: Challenge[] = [
  {
    id: 'sustainable-city',
    titleUz: '1. Barqaror 24/7 Shahar (0 uzilish + SoC muvozanati)',
    titleEn: '1. Sustainable 24/7 City (0h outage + stable SoC)',
    goalUz:
      'Elektr uzilishi 0 soat boʻlsin VA batareya kun oxirida boshlangʻich zaryadidan kamayib ketmasin (ertasi kun uchun barqaror sikl).',
    goalEn:
      'Achieve 0 blackout hours AND end the 24h cycle with Battery SoC within 5% of starting SoC.',
    hintUz: 'Kunlik generatsiya kunlik talab + batareya yoʻqotishidan yuqori boʻlishi kerak.',
    hintEn: 'Daily generation must cover city demand plus battery round-trip losses.',
    check: (_p, s) => s.blackoutHours === 0 && s.socSustainable,
  },
  {
    id: 'solar-island',
    titleUz: '2. Faqat Quyosh + Batareya (100% Solar Island)',
    titleEn: '2. 100% Solar + Battery Only Island',
    goalUz:
      'Shamol, Gidro, Geotermal va Biomassani oʻchiring — faqat Quyosh panellari va BESS batareya bilan 0 soat uzilishga erishing!',
    goalEn:
      'Disable Wind, Hydro, Geothermal, and Biomass — keep the city at 0 blackout hours using Solar + BESS alone!',
    hintUz: '"Navoiy Quyosh + BESS" ssenariysini sinab koʻring yoki katta panel + batareya sozlang.',
    hintEn: 'Try the "Navoiy Solar + BESS" preset or size large Solar + Battery storage.',
    check: (p, s) =>
      p.solar.enabled &&
      !p.wind.enabled &&
      !p.hydro.enabled &&
      !p.geothermal.enabled &&
      !p.biomass.enabled &&
      s.blackoutHours === 0,
  },
  {
    id: 'wind-safety',
    titleUz: '3. Boʻron Himoyasi (Cut-out Brake > 25 m/s)',
    titleEn: '3. Storm Safety Brake (Cut-out > 25 m/s)',
    goalUz:
      'Shamol tezligini 25 m/s dan oshirib, turbina avtomatik himoya tormoziga oʻtishini sinab koʻring.',
    goalEn:
      'Push wind speed above 25 m/s to trigger the aerodynamic storm safety brake.',
    hintUz:
      'Shamol tezligini 25.5–30 m/s ga koʻtaring yoki "Qishki Boʻron Sinovi" ssenariysini tanlang.',
    hintEn: 'Raise Wind Speed > 25 m/s or load the Winter Storm preset.',
    check: (p, s) =>
      p.wind.enabled &&
      (calculateWind(p.wind).status === 'cut_out_brake' || s.anyWindCutOutHour),
  },
  {
    id: 'winter-survival',
    titleUz: '4. Qishki Barqarorlik Sinovi',
    titleEn: '4. Winter Resilience Test',
    goalUz:
      'Faslni "Qish" ga oʻtkazing (qisqa kun + 18% yuqori talab) va shunga qaramay 0 soat uzilishga erishing!',
    goalEn:
      'Switch Season to Winter (shorter daylight + 18% higher load) while maintaining 0 blackout hours!',
    hintUz: 'Qishda quyosh qisqaradi — Gidro, Geotermal, Shamol yoki BESS bilan muvozanatlang.',
    hintEn: 'Winter reduces solar — compensate with Hydro, Geothermal, Wind, or BESS.',
    check: (p, s) => p.grid.season === 'winter' && s.blackoutHours === 0,
  },
  {
    id: 'lean-economics',
    titleUz: '5. Isrofsiz Iqtisodiyot (Isrof < 15% & Payback < 8 yil)',
    titleEn: '5. Lean Grid Economics (Curtailment < 15% & Payback < 8 yrs)',
    goalUz:
      'Ortiqcha isrof qilinadigan energiyani 15% dan kam ushlab, real yetkazib berilgan energiya boʻyicha oʻzini oqlash muddatini 8 yildan past qiling.',
    goalEn:
      'Keep wasted curtailment under 15% and achieve a real delivered-energy payback under 8 years.',
    hintUz: 'Stansiyalarni haddan tashqari kattalashtirmang — talabga mos muvozanatli miks tanlang.',
    hintEn: 'Avoid oversizing plants; match generation closely to city load + BESS.',
    check: (_p, s) =>
      s.blackoutHours === 0 &&
      s.curtailmentPercent < 15 &&
      s.paybackYears > 0 &&
      s.paybackYears < 8,
  },
];

export const ExperimentsPanel: React.FC<ExperimentsPanelProps> = ({
  lang,
  params,
  summary,
  onJumpToGrid,
}) => {
  const passedCount = CHALLENGES.filter((c) => c.check(params, summary)).length;

  return (
    <div className="experiments-container">
      <div className="experiments-banner">
        <div>
          <h2>
            <FlaskConical size={22} />{' '}
            {lang === 'uz'
              ? 'Amaliy Laboratoriya Topshiriqlari'
              : 'Guided Engineering & Physics Challenges'}
          </h2>
          <p className="muted">
            {lang === 'uz'
              ? 'Parametrlarni sozlab quyidagi 5 ta ilmiy-muhandislik sinovini bajaring:'
              : 'Tune the simulator controls to satisfy all 5 engineering challenges:'}
          </p>
        </div>
        <div className="score-pill">
          {passedCount} / {CHALLENGES.length}{' '}
          {lang === 'uz' ? 'Bajarildi' : 'Passed'}
        </div>
      </div>

      <div className="challenges-grid">
        {CHALLENGES.map((ch) => {
          const passed = ch.check(params, summary);
          return (
            <div
              key={ch.id}
              className={`challenge-card ${passed ? 'challenge-passed' : ''}`}
            >
              <div className="challenge-top">
                <h3>{lang === 'uz' ? ch.titleUz : ch.titleEn}</h3>
                <span className={`badge ${passed ? 'badge-pass' : 'badge-pending'}`}>
                  <CheckCircle2 size={14} />{' '}
                  {passed
                    ? lang === 'uz'
                      ? 'Bajarildi!'
                      : 'Passed!'
                    : lang === 'uz'
                    ? 'Sinab koʻring'
                    : 'Pending'}
                </span>
              </div>
              <p className="challenge-body">
                {lang === 'uz' ? ch.goalUz : ch.goalEn}
              </p>
              <div className="challenge-hint">
                💡 {lang === 'uz' ? ch.hintUz : ch.hintEn}
              </div>
            </div>
          );
        })}
      </div>

      <div className="center-action">
        <button className="btn-primary" onClick={onJumpToGrid} type="button">
          {lang === 'uz'
            ? 'Tarmoq simulyatoriga qaytish →'
            : 'Return to Smart Grid →'}
        </button>
      </div>
    </div>
  );
};
