import { FormEvent, useState } from 'react';
import { Check, Plus, Trash2, UserCheck } from 'lucide-react';
import { getSpeedTier } from '../data/progression';
import { ClassGroup, EsoCourse, StudentProfile } from '../types/math';
import { isValidStudentCode, normalizeStudentCode } from '../utils/accessAuth';
import { EmblemAvatar } from './EmblemAvatar';

interface ProfilesViewProps {
  profiles: StudentProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string, course: EsoCourse, group: ClassGroup) => void;
  onDeleteProfile: (id: string) => void;
}

const COURSES: EsoCourse[] = ["1r d'ESO", "2n d'ESO", "3r d'ESO", "4t d'ESO"];
const GROUPS: ClassGroup[] = ['A', 'B', 'C'];

export function ProfilesView({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
}: ProfilesViewProps) {
  const [identityMode, setIdentityMode] = useState<'name' | 'code'>('name');
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newCourse, setNewCourse] = useState<EsoCourse>("1r d'ESO");
  const [newGroup, setNewGroup] = useState<ClassGroup>('A');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canSubmit =
    identityMode === 'code' ? isValidStudentCode(newCode) : newName.trim().length >= 2;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (identityMode === 'code') {
      onCreateProfile(normalizeStudentCode(newCode), newCourse, newGroup);
      setNewCode('');
    } else {
      onCreateProfile(newName.trim(), newCourse, newGroup);
      setNewName('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Profiles List */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Perfils d’alumnat</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Cada alumne manté el seu nivell temporal, les estrelles guanyades i les medalles de forma independent en aquest navegador.
          </p>
        </div>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {profiles.map((p) => {
            const isActive = p.id === activeProfileId;
            const tier = getSpeedTier(p.currentTier);
            const isConfirmingDelete = confirmDeleteId === p.id;

            return (
              <div
                key={p.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isActive ? 'bg-sky-50/50' : 'bg-white'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <EmblemAvatar emblemId={p.equippedEmblemId} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">{p.name}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {p.course} · Classe {p.group} · Nivell {tier.id} ({tier.secondsPerQuestion.toFixed(1)} s) ·{' '}
                      {p.starsBalance} estrelles · {p.totalCorrect} encerts
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-100 text-sky-900 text-xs font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      Actiu
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectProfile(p.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Seleccionar</span>
                    </button>
                  )}

                  {profiles.length > 1 && (
                    <>
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProfile(p.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 cursor-pointer"
                          >
                            Cancel·lar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          aria-label={`Eliminar perfil ${p.name}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Create New Profile */}
      <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Afegir un nou alumne</h3>
        <p className="text-xs text-slate-500">
          Crea un perfil individual per fer seguiment propi de la progressió temporal i desbloquejar recompenses.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setIdentityMode('name')}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                identityMode === 'name'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nom i Cognoms
            </button>
            <button
              type="button"
              onClick={() => setIdentityMode('code')}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                identityMode === 'code'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Codi (A00–C60)
            </button>
          </div>

          {identityMode === 'name' ? (
            <div>
              <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nom i Cognoms
              </label>
              <input
                id="student-name"
                type="text"
                maxLength={60}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: Marta Soler Puig"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="student-code" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Codi d’alumne (A00–C60)
              </label>
              <input
                id="student-code"
                type="text"
                maxLength={3}
                value={newCode}
                onChange={(e) => {
                  const normalized = normalizeStudentCode(e.target.value);
                  setNewCode(normalized);
                  const first = normalized[0];
                  if (first === 'A' || first === 'B' || first === 'C') {
                    setNewGroup(first);
                  }
                }}
                placeholder="Ex: A05"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-semibold uppercase tracking-widest text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-sans placeholder:font-normal focus:outline-none focus:border-sky-500"
              />
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Curs</span>
            <div className="grid grid-cols-2 gap-2">
              {COURSES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setNewCourse(item)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    newCourse === item
                      ? 'bg-sky-50 border-sky-400 text-sky-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Classe</span>
            <div className="grid grid-cols-3 gap-2">
              {GROUPS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setNewGroup(item);
                    if (identityMode === 'code' && newCode.length > 0) {
                      setNewCode(item + newCode.slice(1));
                    }
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    newGroup === item
                      ? 'bg-sky-50 border-sky-400 text-sky-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Classe {item}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear perfil</span>
          </button>
        </form>
      </aside>
    </div>
  );
}
