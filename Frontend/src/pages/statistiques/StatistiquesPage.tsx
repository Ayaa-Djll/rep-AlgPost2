import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Download, Plus, X } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { PRESTATIONS } from '../../constants/prestations';
import { exportToExcel } from '../../services/excelService';

type Periode = '1j' | '1s' | '1m' | '1a';
type ClasseId = 'R1' | 'R2' | 'R3' | 'R4';

const CLASSES: ClasseId[] = ['R1', 'R2', 'R3', 'R4'];

// Liste par défaut vide : les bureaux viennent de la page Bureaux
const CLASSE_BUREAU: Record<string, ClasseId> = {};

const DEFAULT_CLASSE: ClasseId = 'R1';

const BASE_OPS: Record<string, number> = {
  'Blida RP': 760,
  'Boufarik RP': 650,
  'Meftah': 560,
};

const PERIODES: { id: Periode; label: string }[] = [
  { id: '1j', label: '1 jour' },
  { id: '1s', label: '1 semaine' },
  { id: '1m', label: '1 mois' },
  { id: '1a', label: '1 an' },
];

const POINTS: Record<Periode, number> = { '1j': 1, '1s': 7, '1m': 30, '1a': 12 };
const JOURS: Record<Periode, number> = { '1j': 1, '1s': 7, '1m': 30, '1a': 312 };
const JOURS_OUVRES = 26;
const MONTANT_MOYEN = 47000; // DA par opération (simulation)

const COLORS = ['#1557cd', '#059669', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'];
const PIE_COLORS = [
  '#1557cd', '#f59e0b', '#059669', '#7c3aed', '#db2777', '#0891b2',
  '#ea580c', '#65a30d', '#475569', '#0d9488', '#c026d3', '#dc2626',
];

const END_DATE = new Date(2026, 10, 13);

const hash = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  return h;
};

const labelFor = (periode: Periode, i: number, count: number): string => {
  if (periode === '1a') {
    const d = new Date(END_DATE.getFullYear(), END_DATE.getMonth() - (count - 1 - i), 1);
    return d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
  }
  const d = new Date(END_DATE);
  d.setDate(END_DATE.getDate() - (count - 1 - i));
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const fmt = (n: number) => n.toLocaleString('fr-FR');

const fmtDA = (v: number) =>
  v >= 1_000_000_000
    ? `${(v / 1_000_000_000).toFixed(2).replace('.', ',')} Md DA`
    : v >= 1_000_000
    ? `${(v / 1_000_000).toFixed(1).replace('.', ',')} M DA`
    : `${fmt(Math.round(v))} DA`;

// Parts simulées (normalisées pour que la somme = 100 %)
const prestWeight = (id: string) => 0.08 + (hash(id) % 30) / 100;
const prestShare = (id: string) =>
  prestWeight(id) / PRESTATIONS.reduce((a, p) => a + prestWeight(p.id), 0);

const opWeight = (op: string) => 0.05 + (hash(op) % 25) / 100;
const opShare = (ops: string[], op: string) =>
  opWeight(op) / ops.reduce((a, o) => a + opWeight(o), 0);

const pillClass = (active: boolean) =>
  `px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
    active ? 'bg-[#1557cd] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
  }`;

// Opérations (sans filtre prestation) d'un bureau pour le point i
const unscopedOps = (b: string, i: number, mult: number): number => {
  const base = BASE_OPS[b] ?? 350 + (hash(b) % 300);
  const wave = 1 + 0.12 * Math.sin(i / 2 + (hash(b) % 7));
  return base * wave * mult;
};

export const StatistiquesPage: React.FC = () => {
  const { showToast, bureaux } = useApp();

  // Classes : bureaux par défaut + bureaux de la page Bureaux
  const classeMap = useMemo(() => {
    const m: Record<string, ClasseId> = { ...CLASSE_BUREAU };
    bureaux.forEach((b) => {
      if (b.classe && b.statut === 'Actif') m[b.nom] = b.classe;
    });
    return m;
  }, [bureaux]);

  const bureauxOfClasse = (c: ClasseId) =>
    Object.keys(classeMap).filter((b) => classeMap[b] === c);

  const [periode, setPeriode] = useState<Periode>('1s');
  const [classe, setClasse] = useState<ClasseId>(DEFAULT_CLASSE);
  const [prestationId, setPrestationId] = useState('');
  const [operation, setOperation] = useState('');
  const [selectedBureaux, setSelectedBureaux] = useState<string[]>(
    bureauxOfClasse(DEFAULT_CLASSE).slice(0, 2)
  );
  const [showAddBureauModal, setShowAddBureauModal] = useState(false);

  const prestation = PRESTATIONS.find((p) => p.id === prestationId);
  const count = POINTS[periode];
  const mult = periode === '1a' ? JOURS_OUVRES : 1;

  // Part de la prestation / opération dans le total du bureau
  const factor = useMemo(() => {
    if (!prestation) return 1;
    const fp = prestShare(prestation.id);
    if (!operation) return fp;
    return fp * opShare(prestation.operations, operation);
  }, [prestation, operation]);

  // Série (nombre d'opérations) par point et par bureau
  const opsSeries = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const row: Record<string, number | string> = { label: labelFor(periode, i, count) };
      selectedBureaux.forEach((b) => {
        row[b] = Math.round(unscopedOps(b, i, mult) * factor);
      });
      return row;
    });
  }, [periode, count, mult, selectedBureaux, factor]);

  // Colonnes : montant (DA)
  const chartData = opsSeries.map((row) => {
    const out: Record<string, number | string> = { label: row.label };
    selectedBureaux.forEach((b) => {
      out[b] = Number(row[b]) * MONTANT_MOYEN;
    });
    return out;
  });

  // Tableau détaillé
  const baseRows = selectedBureaux.map((b) => {
    const values = opsSeries.map((r) => Number(r[b]));
    const total = values.reduce((a, c) => a + c, 0);
    return {
      bureau: b,
      classe: classeMap[b] ?? '-',
      total,
      montant: total * MONTANT_MOYEN,
      moyenne: Math.round(total / JOURS[periode]),
      meilleur: Math.max(...values),
    };
  });
  const avgTotal = baseRows.length
    ? baseRows.reduce((a, r) => a + r.total, 0) / baseRows.length
    : 0;
  const rows = baseRows.map((r) => ({
    ...r,
    pct: avgTotal ? Math.round(((r.total - avgTotal) / avgTotal) * 100) : 0,
  }));
  const maxMontant = rows.length ? Math.max(...rows.map((r) => r.montant)) : 0;
  const topBureau = rows.find((r) => r.montant === maxMontant);
  const lowBureau = rows.length
    ? rows.reduce((a, r) => (r.total < a.total ? r : a), rows[0])
    : undefined;
  const peak = opsSeries.reduce<{ s: number; label: string }>(
    (best, row) => {
      const s = selectedBureaux.reduce((a, b) => a + Number(row[b]), 0);
      return s > best.s ? { s, label: String(row.label) } : best;
    },
    { s: -1, label: '-' }
  );

  // ----- Donut (un seul bureau) -----
  const singleBureau = selectedBureaux.length === 1 ? selectedBureaux[0] : null;

  const donut = useMemo(() => {
    if (!singleBureau) return null;
    let bureauTotal = 0;
    for (let i = 0; i < count; i++) bureauTotal += unscopedOps(singleBureau, i, mult);
    bureauTotal = Math.round(bureauTotal) * MONTANT_MOYEN;

    if (!prestation) {
      return {
        title: 'Répartition par prestation',
        total: bureauTotal,
        items: PRESTATIONS.map((p) => ({
          name: p.nom,
          value: Math.round(bureauTotal * prestShare(p.id)),
        })),
      };
    }
    const prestTotal = bureauTotal * prestShare(prestation.id);
    if (!operation) {
      return {
        title: `Répartition des opérations : ${prestation.nom}`,
        total: Math.round(prestTotal),
        items: prestation.operations.map((op) => ({
          name: op,
          value: Math.round(prestTotal * opShare(prestation.operations, op)),
        })),
      };
    }
    const opVal = Math.round(prestTotal * opShare(prestation.operations, operation));
    return {
      title: `${operation} dans ${prestation.nom}`,
      total: Math.round(prestTotal),
      items: [
        { name: operation, value: opVal },
        { name: 'Autres opérations de la prestation', value: Math.round(prestTotal) - opVal },
      ],
    };
  }, [singleBureau, count, mult, prestation, operation]);

  const donutItems = donut ? [...donut.items].sort((a, b) => b.value - a.value) : [];

  const periodeLabel = PERIODES.find((p) => p.id === periode)?.label ?? '';
  const scopeLabel = prestation
    ? `${prestation.nom}${operation ? ' › ' + operation : ''}`
    : 'Toutes les prestations';

  const handleExport = () => {
    const dataToExport = rows.map((r) => ({
      Bureau: r.bureau,
      Classe: r.classe,
      Période: periodeLabel,
      Prestation: prestation ? prestation.nom : 'Toutes',
      Opération: operation || 'Toutes',
      Opérations: r.total,
      'Montant (DA)': r.montant,
      'Moyenne / Jour': r.moyenne,
      [periode === '1a' ? 'Meilleur Mois' : 'Meilleur Jour']: r.meilleur,
      'Écart à la Moyenne (%)': r.pct,
    }));
    exportToExcel(dataToExport, 'statistiques_comparaison_algerieposte');
    showToast('Exportation Excel réussie !', 'success');
  };

  const changeClasse = (c: ClasseId) => {
    setClasse(c);
    setSelectedBureaux(bureauxOfClasse(c).slice(0, 2));
  };

  const changePrestation = (id: string) => {
    setPrestationId(id);
    setOperation('');
  };

  const removeBureau = (bureau: string) => {
    if (selectedBureaux.length <= 1) {
      showToast('Conservez au moins un bureau.', 'error');
      return;
    }
    setSelectedBureaux((prev) => prev.filter((b) => b !== bureau));
  };

  const addBureau = (bureauName: string) => {
    if (!selectedBureaux.includes(bureauName)) {
      setSelectedBureaux((prev) => [...prev, bureauName]);
      showToast(`Bureau ${bureauName} ajouté.`, 'info');
    }
    setShowAddBureauModal(false);
  };

  // Seulement les bureaux de la même classe
  const availableBureaux = bureauxOfClasse(classe).filter((b) => !selectedBureaux.includes(b));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Statistiques et comparaison
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Comparaison des montants (DA) entre bureaux de la même classe
          </p>
        </div>

        <button
          onClick={handleExport}
          className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg shadow-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-gray-500" />
          <span>Exporter en Excel</span>
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Période */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Période</label>
            <div className="inline-flex flex-wrap p-1 bg-gray-50 border border-gray-200/80 rounded-xl gap-1">
              {PERIODES.map((p) => (
                <button key={p.id} onClick={() => setPeriode(p.id)} className={pillClass(periode === p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Classe */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Classe</label>
            <div className="inline-flex flex-wrap p-1 bg-gray-50 border border-gray-200/80 rounded-xl gap-1">
              {CLASSES.map((c) => (
                <button key={c} onClick={() => changeClasse(c)} className={pillClass(classe === c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Prestation */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Prestation</label>
            <select
              value={prestationId}
              onChange={(e) => changePrestation(e.target.value)}
              className="w-full px-3.5 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Toutes les prestations</option>
              {PRESTATIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Opération (après choix d'une prestation) */}
          {prestation && (
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-gray-700 mb-2">
                Opération ({prestation.nom})
              </label>
              <select
                value={operation}
                onChange={(e) => setOperation(e.target.value)}
                className="w-full px-3.5 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Toutes les opérations de cette prestation</option>
                {prestation.operations.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Bureaux à comparer */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Bureaux à comparer (classe {classe})
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {selectedBureaux.map((b, idx) => (
              <span
                key={b}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-white shadow-xs"
                style={{ borderColor: COLORS[idx % COLORS.length], color: COLORS[idx % COLORS.length] }}
              >
                {b}
                <button
                  type="button"
                  onClick={() => removeBureau(b)}
                  className="text-gray-400 hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            <button
              type="button"
              onClick={() => setShowAddBureauModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span>Ajouter un bureau</span>
            </button>
          </div>
          {singleBureau && (
            <p className="text-[11px] text-gray-400 mt-2">
              Un seul bureau sélectionné : affichage en répartition (cercle). Ajoutez un bureau pour comparer.
            </p>
          )}
        </div>
      </div>

      {/* Graphique : donut (1 bureau) ou colonnes (2+ bureaux) */}
      {singleBureau && donut ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">{donut.title}</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {singleBureau} ({classeMap[singleBureau]}) · {periodeLabel} · montant en DA
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="relative h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutItems}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="90%"
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {donutItems.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const v = Number(payload[0].value);
                        const pct = donut.total ? (v / donut.total) * 100 : 0;
                        return (
                          <div className="bg-white p-3 border rounded-xl shadow-lg text-xs space-y-1 max-w-[220px]">
                            <p className="font-bold text-gray-900">{String(payload[0].name)}</p>
                            <p className="text-gray-700">{fmtDA(v)}</p>
                            <p className="font-bold text-blue-700">{pct.toFixed(1).replace('.', ',')} %</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] text-gray-400">Total</span>
                <span className="text-lg font-black text-gray-900">{fmtDA(donut.total)}</span>
              </div>
            </div>

            <ul className="space-y-2 text-xs max-h-72 overflow-y-auto pr-1">
              {donutItems.map((it, i) => {
                const pct = donut.total ? (it.value / donut.total) * 100 : 0;
                return (
                  <li key={it.name} className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                    />
                    <span className="flex-1 text-gray-800 font-medium truncate">{it.name}</span>
                    <span className="text-gray-500 shrink-0">{fmtDA(it.value)}</span>
                    <span className="w-14 text-right font-bold text-gray-900 shrink-0">
                      {pct.toFixed(1).replace('.', ',')} %
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Montant (DA) {periode === '1a' ? 'par mois' : periode === '1j' ? 'du jour' : 'par jour'}
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {periodeLabel} · {scopeLabel} · classe {classe}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              {selectedBureaux.map((b, idx) => (
                <div key={b} className="flex items-center gap-1.5" style={{ color: COLORS[idx % COLORS.length] }}>
                  <span
                    className="w-3 h-3 rounded-sm inline-block"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  {b}
                </div>
              ))}
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
                barCategoryGap="22%"
                barGap={2}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(v: number) =>
                    v >= 1_000_000_000
                      ? `${(v / 1_000_000_000).toFixed(1)} Md`
                      : v >= 1_000_000
                      ? `${(v / 1_000_000).toFixed(1)} M`
                      : v >= 1_000
                      ? `${Math.round(v / 1000)} k`
                      : String(v)
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(21,87,205,0.06)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border rounded-xl shadow-lg text-xs space-y-1">
                          <p className="font-bold text-gray-900 border-b pb-1">
                            {payload[0].payload.label}
                          </p>
                          {payload.map((p, i) => (
                            <div
                              key={i}
                              className="flex justify-between gap-4 font-medium"
                              style={{ color: p.color }}
                            >
                              <span>{p.name}:</span>
                              <span className="font-bold">{fmtDA(Number(p.value))}</span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                {selectedBureaux.map((b, idx) => (
                  <Bar
                    key={b}
                    dataKey={b}
                    name={b}
                    fill={COLORS[idx % COLORS.length]}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={periode === '1j' ? 90 : 40}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Total sur la période & Lecture rapide (2+ bureaux) */}
      {!singleBureau && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-5">Montant total sur la période</h3>
            <div className="space-y-4 text-xs">
              {rows.map((r, idx) => (
                <div key={r.bureau}>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-gray-800">{r.bureau}</span>
                    <span className="font-bold text-gray-900">{fmtDA(r.montant)}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3.5">
                    <div
                      className="h-3.5 rounded-full"
                      style={{
                        width: `${maxMontant ? (r.montant / maxMontant) * 100 : 0}%`,
                        backgroundColor: COLORS[idx % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-5">Lecture rapide</h3>
            <ul className="space-y-3.5 text-xs text-gray-700">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                <span>
                  <strong className="text-gray-900">{topBureau?.bureau}</strong> a le montant le plus élevé.
                </span>
              </li>
              {lowBureau && lowBureau.pct < 0 && (
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-gray-900">{lowBureau.bureau}</strong> est{' '}
                    {Math.abs(lowBureau.pct)} % sous la moyenne des {rows.length} bureaux.
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                <span>
                  Pic d'activité : <strong className="text-gray-900">{peak.label}</strong> pour l'ensemble des bureaux.
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Détail par bureau */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 overflow-hidden">
        <h3 className="text-sm font-bold text-gray-900 mb-4">Détail par bureau</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3 px-4">BUREAU</th>
                <th className="py-3 px-4">CLASSE</th>
                <th className="py-3 px-4">MONTANT (DA)</th>
                <th className="py-3 px-4">OPÉRATIONS</th>
                <th className="py-3 px-4">MOYENNE / JOUR</th>
                <th className="py-3 px-4">{periode === '1a' ? 'MEILLEUR MOIS' : 'MEILLEUR JOUR'}</th>
                <th className="py-3 px-4">ÉCART À LA MOYENNE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/70 text-xs">
              {rows.map((row) => (
                <tr key={row.bureau} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-gray-900">{row.bureau}</td>
                  <td className="py-3.5 px-4 text-gray-700">{row.classe}</td>
                  <td className="py-3.5 px-4 text-gray-700">{fmt(row.montant)}</td>
                  <td className="py-3.5 px-4 text-gray-700">{fmt(row.total)}</td>
                  <td className="py-3.5 px-4 text-gray-700">{fmt(row.moyenne)}</td>
                  <td className="py-3.5 px-4 text-gray-700">{fmt(row.meilleur)}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full font-bold text-[11px] ${
                        row.pct > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : row.pct < 0
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {row.pct > 0 ? '+' : ''}
                      {row.pct} %
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal ajout bureau (même classe uniquement) */}
      {showAddBureauModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Ajouter un bureau</h3>
            <p className="text-[11px] text-gray-400 mb-3">
              Seuls les bureaux de la classe {classe} sont comparables.
            </p>
            <div className="space-y-2 mb-4 max-h-72 overflow-y-auto">
              {availableBureaux.length > 0 ? (
                availableBureaux.map((b) => (
                  <button
                    key={b}
                    onClick={() => addBureau(b)}
                    className="w-full text-left px-3.5 py-2 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-300 text-xs font-semibold text-gray-800 transition-colors cursor-pointer"
                  >
                    + {b}
                  </button>
                ))
              ) : (
                <p className="text-xs text-gray-500">Aucun autre bureau dans la classe {classe}.</p>
              )}
            </div>
            <button
              onClick={() => setShowAddBureauModal(false)}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};