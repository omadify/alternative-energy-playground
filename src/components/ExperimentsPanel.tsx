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
  onJumpToLab: () => void;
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
    id: 'zero-blackout',
    titleUz: '1. Chiroqsiz Qolmagan Shahar (0 soat uzilish)',
    titleEn: '1. Zero-Blackout Smart City (0h outage)',
    goalUz:
      'Shahar tarmogʻini shunday muvozanatlangki, 24 soat davomida elektr uzilishi 0 soat boʻlsin va barqarorlik 100% ga yetsin.',
    goalEn:
      'Balance generation and battery storage so blackout hours = 0 and grid reliability hits 100%.',
    hintUz: 'Gidro/Geotermal baseload yoki BESS batareya sigʻimini oshiring.',
    hintEn: 'Increase Hydro/Geothermal baseload or BESS capacity.',
    check: (_p, s) => s.blackoutHours === 0 && s.renewableCoveragePercent === 100,
  },
  {
    id: 'wind-safety',
    titleUz: '2. Boʻron Himoyasi (Cut-out Brake > 25 m/s)',
    titleEn: '2. Storm Safety Brake (Cut-out > 25 m/s)',
    goalUz:
      'Shamol tezligini 25 m/s dan oshirib, turbina avtomatik himoya tormoziga oʻtishini sinab koʻring.',
    goalEn:
      'Push wind speed above 25 m/s to trigger the aerodynamic cut-out safety brake.',
    hintUz:
      'Shamol tezligini 24–30 m/s ga oshiring yoki "Qishki Boʻron Sinovi" ssenariysini tanlang.',
    hintEn: 'Raise Wind Speed above 24 m/s or load the Winter Storm preset.',
    check: (p, s) =>
      p.wind.enabled &&
      (calculateWind(p.wind).status === 'cut_out_brake' || s.anyWindCutOutHour),
  },
  {
    id: 'co2-hero',
    titleUz: '3. Ekologik Qahramon (14+ tonna CO₂/kun)',
    titleEn: '3. Carbon Eliminator (14,000+ kg CO₂/day)',
    goalUz:
      'Kunlik kamida 14,000 kg sof CO₂ gazini tejaydigan yuqori quvvatli yashil tizim yarating.',
    goalEn:
      'Scale up renewables to avoid at least 14,000 kg of net CO₂ per day.',
    hintUz: 'Quyosh maydoni, Shamol turbinalari yoki Gidro quvvatini oshiring.',
    hintEn: 'Scale up Solar area, Wind turbines, or Hydro flow & head.',
    check: (_p, s) => s.co2SavedKgPerDay >= 14000,
  },
  {
    id: 'winter-survival',
    titleUz: '4. Qishki Barqarorlik Sinovi',
    titleEn: '4. Winter Resilience Test',
    goalUz:
      'Fasl rejimini "Qish" ga oʻtkazing (qisqa kun + yuqori talab) va shunga qaramay 0 soat uzilishga erishing!',
    goalEn:
      'Switch Season to Winter (shorter daylight + higher demand) while maintaining 0 blackout hours!',
    hintUz: 'Qishda quyosh qisqaradi — Gidro, Geotermal yoki Shamol bilan balanslang.',
    hintEn: 'Winter shortens solar hours — balance with Hydro, Geothermal, or Wind.',
    check: (p, s) => p.grid.season === 'winter' && s.blackoutHours === 0,
  },
  {
    id: 'fast-roi',
    titleUz: '5. Samarali Iqtisodiyot (Payback < 5.5 yil)',
    titleEn: '5. Optimal Economics (Payback < 5.5 yrs)',
    goalUz:
      'Oʻrtacha tannarxni past ushlab, sarmoyaning oʻzini oqlash muddatini 5.5 yildan kam qiling.',
    goalEn:
      'Keep CAPEX lean and achieve an estimated payback period under 5.5 years.',
    hintUz:
      'Arzon LCOE manbalari (Quyosh + Shamol) ulushini oshiring va batareyani haddan tashqari kattalashtirmang.',
    hintEn:
      'Favor low-LCOE Solar + Wind and avoid over-sizing battery storage.',
    check: (_p, s) => s.paybackYears > 0 && s.paybackYears < 5.5,
  },
];

export const ExperimentsPanel: React.FC<ExperimentsPanelProps> = ({
  lang,
  params,
  summary,
  onJumpToLab,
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
              : 'Guided Physics & Microgrid Challenges'}
          </h2>
          <p className="muted">
            {lang === 'uz'
              ? 'Slayderlarni sozlab quyidagi 5 ta ilmiy-amaliy sinovdan oʻting — tizim avtomatik baholaydi:'
              : 'Tune the Energy Lab controls to pass all 5 engineering challenges — verified live:'}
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
        <button className="btn-primary" onClick={onJumpToLab} type="button">
          {lang === 'uz'
            ? 'Laboratoriyaga qaytib sinash →'
            : 'Go to Energy Lab →'}
        </button>
      </div>
    </div>
  );
};
