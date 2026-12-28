import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Edit2, Trash2, X, Check, Lock, Info } from 'lucide-react';
import type { Bureau, ClasseBureau } from '../../types';
import { StatusBadge } from '../../components/common/Badge';

const CLASSES: ClasseBureau[] = ['R1', 'R2', 'R3', 'R4'];
const IP_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;

export const BureauxPage: React.FC = () => {
  const { bureaux, addBureau, updateBureau, deleteBureau, currentUser, canPerform, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(canPerform.addBureau);
  const [editingBureau, setEditingBureau] = useState<Bureau | null>(null);
  const [bureauToDelete, setBureauToDelete] = useState<Bureau | null>(null);

  // Form State (ordre : nom, code comptable, code postal, wilaya, IP, classe, CCP)
  const [nom, setNom] = useState('');
  const [codeComptable, setCodeComptable] = useState('');
  const [codePostal, setCodePostal] = useState('');
  const [wilaya, setWilaya] = useState('Blida');
  const [adresseIP, setAdresseIP] = useState('');
  const [classe, setClasse] = useState<ClasseBureau>('R1');
  const [ccp, setCcp] = useState('');

  const resetForm = () => {
    setNom('');
    setCodeComptable('');
    setCodePostal('');
    setWilaya('Blida');
    setAdresseIP('');
    setClasse('R1');
    setCcp('');
  };

  const handleOpenAddForm = () => {
    if (!canPerform.addBureau) {
      showToast('Accès refusé : Seul le Super Administrateur peut ajouter des bureaux.', 'error');
      return;
    }
    setEditingBureau(null);
    resetForm();
    setShowForm(true);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleOpenEditForm = (b: Bureau) => {
    if (!canPerform.editBureau) {
      showToast('Accès refusé : Seul le Super Administrateur peut modifier un bureau.', 'error');
      return;
    }
    setEditingBureau(b);
    setNom(b.nom);
    setCodeComptable(b.codeComptable);
    setCodePostal(b.codePostal);
    setWilaya(b.wilaya);
    setAdresseIP(b.adresseIP ?? '');
    setClasse(b.classe ?? 'R1');
    setCcp(b.ccp && b.ccp !== '-' ? b.ccp : '');
    setShowForm(true);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setEditingBureau(null);
    resetForm();
    if (!canPerform.addBureau) {
      setShowForm(false);
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codePostal || !nom) {
      showToast('Le nom et le code postal sont requis.', 'error');
      return;
    }
    if (adresseIP.trim() && !IP_REGEX.test(adresseIP.trim())) {
      showToast('Adresse IP invalide (exemple : 192.168.1.10).', 'error');
      return;
    }

    if (editingBureau) {
      const ok = updateBureau({
        ...editingBureau,
        nom,
        codeComptable,
        codePostal,
        wilaya,
        adresseIP: adresseIP.trim(),
        classe,
        ccp: ccp.trim() || '-',
      });
      if (ok) {
        setEditingBureau(null);
        resetForm();
      }
    } else {
      const ok = addBureau({
        nom,
        codeComptable,
        codePostal,
        wilaya,
        adresseIP: adresseIP.trim(),
        classe,
        ccp: ccp.trim() || '-',
        statut: 'Actif',
      });
      if (ok) {
        resetForm();
      }
    }
  };

  const filteredBureaux = bureaux.filter((b) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      b.codePostal.toLowerCase().includes(q) ||
      b.codeComptable.toLowerCase().includes(q) ||
      b.nom.toLowerCase().includes(q) ||
      b.wilaya.toLowerCase().includes(q) ||
      (b.adresseIP ?? '').toLowerCase().includes(q) ||
      (b.ccp ?? '').toLowerCase().includes(q) ||
      (b.classe ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Bureaux</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {bureaux.length} bureaux de la wilaya de Blida
          </p>
        </div>

        {canPerform.addBureau ? (
          <button
            onClick={handleOpenAddForm}
            className="px-4 py-2 bg-[#fbb016] hover:bg-[#e29d0f] text-gray-900 font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Ajouter un bureau</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-gray-600 font-medium">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Ajout réservé au Super Administrateur</span>
          </div>
        )}
      </div>

      {/* Banner pour Visiteur */}
      {currentUser?.role === 'Visiteur' && (
        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex items-start gap-3 text-xs text-blue-900">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Profil Visiteur : </span>
            Vous disposez d'un accès de consultation aux <span className="font-bold">{bureaux.length} bureaux</span>.
            La création, modification et suppression de bureaux sont réservées au Super Administrateur.
          </div>
        </div>
      )}

      {/* Form Card */}
      {canPerform.addBureau && showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">
              {editingBureau ? 'Modifier le bureau' : 'Nouveau bureau'}
            </h3>
            {editingBureau && (
              <button
                onClick={handleCancelForm}
                className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Annuler la modification</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSaveForm} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Nom du bureau
                </label>
                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Nouveau bureau"
                  required
                  className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Code comptable
                </label>
                <input
                  type="text"
                  value={codeComptable}
                  onChange={(e) => setCodeComptable(e.target.value)}
                  placeholder="09199"
                  className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Code postal
                </label>
                <input
                  type="text"
                  value={codePostal}
                  onChange={(e) => setCodePostal(e.target.value)}
                  placeholder="09099"
                  required
                  className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Adresse IP
                </label>
                <input
                  type="text"
                  value={adresseIP}
                  onChange={(e) => setAdresseIP(e.target.value)}
                  placeholder="192.168.1.10"
                  className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Classe</label>
                <select
                  value={classe}
                  onChange={(e) => setClasse(e.target.value as ClasseBureau)}
                  className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  CCP 
                </label>
                <input
                  type="text"
                  value={ccp}
                  onChange={(e) => setCcp(e.target.value)}
                  placeholder="318099"
                  className="w-full px-3.5 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={handleCancelForm}
                className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Annuler</span>
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#fbb016] hover:bg-[#e29d0f] text-gray-900 rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Enregistrer</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Input Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-2">
        <label className="block text-xs font-semibold text-gray-700">Rechercher</label>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="nom, code comptable, code postal, adresse IP, CCP ou classe"
            className="w-full px-3.5 py-2.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Bureaux Table Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-3 text-xs text-gray-500">
          <span>{filteredBureaux.length} bureaux affichés sur un total de {bureaux.length}</span>
          {!canPerform.editBureau && (
            <span className="text-[11px] text-gray-400 flex items-center gap-1">
              <Lock className="w-3 h-3 text-gray-400" /> Mode lecture seule
            </span>
          )}
        </div>

        <div className="overflow-x-auto max-h-[580px] overflow-y-auto">
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3 px-4">NOM</th>
                <th className="py-3 px-4">CODE COMPTABLE</th>
                <th className="py-3 px-4">CODE POSTAL</th>
                <th className="py-3 px-4">WILAYA</th>
                <th className="py-3 px-4">ADRESSE IP</th>
                <th className="py-3 px-4">CCP</th>
                <th className="py-3 px-4">CLASSE</th>
                <th className="py-3 px-4">STATUT</th>
                <th className="py-3 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/70 text-xs">
              {filteredBureaux.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-gray-400">
                    Aucun bureau trouvé avec ces critères de recherche.
                  </td>
                </tr>
              ) : (
                filteredBureaux.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-gray-900">{b.nom}</td>
                    <td className="py-3.5 px-4 font-mono font-medium text-gray-800">
                      {b.codeComptable}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-gray-800">
                      {b.codePostal}
                    </td>
                    <td className="py-3.5 px-4 text-gray-700">{b.wilaya}</td>
                    <td className="py-3.5 px-4 text-gray-700 font-mono">{b.adresseIP || '-'}</td>
                    <td className="py-3.5 px-4 text-gray-700 font-mono">{b.ccp || '-'}</td>
                    <td className="py-3.5 px-4">
                      {b.classe ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          {b.classe}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={b.statut} />
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      {canPerform.editBureau ? (
                        <>
                          <button
                            onClick={() => handleOpenEditForm(b)}
                            className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-gray-500" />
                            <span>Modifier</span>
                          </button>
                          <button
                            onClick={() => setBureauToDelete(b)}
                            className="px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            <span>Supprimer</span>
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-gray-400 italic">Lecture seule</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deletion Confirmation Card */}
      {canPerform.deleteBureau && bureauToDelete && (
        <div className="bg-[#fff5f5] border border-[#fecaca] rounded-2xl p-6 space-y-4 animate-in slide-in-from-bottom-2 duration-150">
          <div>
            <h3 className="text-sm font-bold text-red-900">
              Supprimer le bureau {bureauToDelete.nom} ({bureauToDelete.codePostal}) ?
            </h3>
            <p className="text-xs text-red-700 mt-1">
              Ce bureau a {bureauToDelete.fichiersCount || 785} fichiers. Pour garder l'historique,
              désactivez-le. La suppression définitive efface aussi ses fichiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => setBureauToDelete(null)}
              className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Annuler</span>
            </button>
            <button
              onClick={() => {
                deleteBureau(bureauToDelete.id, false);
                setBureauToDelete(null);
              }}
              className="px-4 py-2 bg-[#fbb016] hover:bg-[#e29d0f] text-gray-900 font-bold text-xs rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Désactiver le bureau</span>
            </button>
            <button
              onClick={() => {
                deleteBureau(bureauToDelete.id, true);
                setBureauToDelete(null);
              }}
              className="px-4 py-2 bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Supprimer définitivement</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};