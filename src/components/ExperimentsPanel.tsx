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
    titleEn: '1. Zero-Blackout City (0h outage)',
    goalUz: 'Shahar tarmogʻini shunday sozlangki, 24 soat davomida elektr uzilishi 0 soat boʻlsin va qamrov 100% ga yetsin.',
    goalEn: 'Tune the energy mix & battery so blackout hours = 0 and grid coverage reaches 100%.',
    hintUz: 'Gidro, Geotermal yoki Batareya sigʻimini (BESS) oshirib koʻring.',
    hintEn: 'Increase Hydro, Geothermal, or Battery Capacity (BESS).',
    check: (_p, s) => s.blackoutHours === 0 && s.renewableCoveragePercent === 100,
  },
  {
    id: 'wind-safety',
    titleUz: '2. Boʻron Himoyasini Tekshirish (Cut-out Brake)',
    titleEn: '2. Test Storm Safety Brake (Cut-out)',
    goalUz: 'Shamol tezligini 25 m/s dan yuqori qilib, turbina xavfsizlik tormozi ishga tushishini kuzating.',
    goalEn: 'Raise wind speed above 25 m/s to trigger the turbine storm safety brake.',
    hintUz: 'Shamol boʻlimida "Shamol tezligi" slayderini 26–30 m/s ga suring.',
    hintEn: 'Move Wind Speed slider above 25 m/s.',
    check: (p) => calculateWind(p.wind).status === 'cut_out_brake',
  },
  {
    id: 'co2-hero',
    titleUz: '3. Ekologik Qahramon (5+ tonna CO₂/kun)',
    titleEn: '3. Carbon Fighter (5,000+ kg CO₂/day)',
    goalUz: 'Kunlik kamida 5,000 kg CO₂ gazini tejaydigan yashil stansiyalar majmuasini yigʻing.',
    goalEn: 'Build a renewable mix that saves at least 5,000 kg of CO₂ per day.',
    hintUz: 'Quyosh maydonini va shamol/gidro quvvatini oshiring.',
    hintEn: 'Scale up Solar area, Wind turbines, or Hydro head.',
    check: (_p, s) => s.co2SavedKgPerDay >= 5000,
  },
  {
    id: 'fast-roi',
    titleUz: '4. Tez Oʻzini Oqlaydigan Loyiha (< 6 yil)',
    titleEn: '4. Fast Payback Economics (< 6 years)',
    goalUz: 'Sarmoyaning oʻzini oqlash muddatini (Payback) 6 yildan kam boʻlgan samarali tizim yarating.',
    goalEn: 'Achieve an estimated CAPEX payback period under 6 years.',
    hintUz: 'Quyosh paneli FIK ni oshiring va batareyani haddan tashqari kattalashtirmang.',
    hintEn: 'Maximize Solar/Wind efficiency without over-sizing battery CAPEX.',
    check: (_p, s) => s.paybackYears > 0 && s.paybackYears < 6,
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
            <FlaskConical size={22} className="inline-icon" />{' '}
            {lang === 'uz'
              ? 'Loyiha Topshiriqlari va Gʻoyalarini Sinash'
              : 'Guided Physics & Grid Challenges'}
          </h2>
          <p className="muted">
            {lang === 'uz'
              ? 'Laboratoriyadagi slayderlarni oʻzgartirib, quyidagi ilmiy topshiriqlarni bajaring:'
              : 'Adjust the sliders in Energy Lab to complete these live-verified challenges:'}
          </p>
        </div>
        <div className="score-pill">
          {passedCount} / {CHALLENGES.length}{' '}
          {lang === 'uz' ? 'Bajarildi' : 'Completed'}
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
                    : 'In Progress'}
                </span>
              </div>
              <p>{lang === 'uz' ? ch.goalUz : ch.goalEn}</p>
              <div className="challenge-hint">
                💡 {lang === 'uz' ? ch.hintUz : ch.hintEn}
              </div>
            </div>
          );
        })}
      </div>

      <div className="center-action">
        <button className="btn-primary" onClick={onJumpToLab}>
          {lang === 'uz'
            ? 'Laboratoriyaga qaytib sinash →'
            : 'Go to Energy Lab →'}
        </button>
      </div>
    </div>
  );
};
