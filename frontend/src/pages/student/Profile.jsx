import { useEffect, useMemo, useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { iniciales, NIVEL_LABELS } from '../../services/roles.js';
import {
  Button,
  CompetenciaBar,
  Input,
  PageHead,
  Select,
  Skeleton,
  Tag,
  Toast
} from '../../components/ui.jsx';

export default function Profile() {
  const perfil = useApi('/me/profile');
  const catalogo = useApi('/catalog/competencias');
  const interesesCat = useApi('/catalog/intereses');

  const [form, setForm] = useState({ nombre: '', programa: '', semestre: '' });
  const [competencias, setCompetencias] = useState([]);
  const [intereses, setIntereses] = useState([]);
  const [nuevaComp, setNuevaComp] = useState('');
  const [nuevoNivel, setNuevoNivel] = useState('40');
  const [toast, setToast] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!perfil.data) return;
    const u = perfil.data.usuario;
    setForm({ nombre: u.nombre || '', programa: u.programa || '', semestre: u.semestre || '' });
    setCompetencias(
      perfil.data.competencias.map((c) => ({
        idCompetencia: c.id_competencia,
        nombre: c.nombre,
        nivel: c.nivel_dominio
      }))
    );
    setIntereses(perfil.data.intereses.map((i) => i.id_interes));
  }, [perfil.data]);

  const disponibles = useMemo(() => {
    const usadas = new Set(competencias.map((c) => c.idCompetencia));
    return (catalogo.data?.data || []).filter((c) => !usadas.has(c.id_competencia));
  }, [catalogo.data, competencias]);

  const agregar = () => {
    if (!nuevaComp) return;
    const comp = (catalogo.data?.data || []).find((c) => String(c.id_competencia) === String(nuevaComp));
    if (!comp) return;
    setCompetencias((prev) => [
      ...prev,
      { idCompetencia: comp.id_competencia, nombre: comp.nombre, nivel: Number(nuevoNivel) }
    ]);
    setNuevaComp('');
    setNuevoNivel('40');
  };

  const quitar = (idCompetencia) => {
    setCompetencias((prev) => prev.filter((c) => c.idCompetencia !== idCompetencia));
  };

  const toggleInteres = (id) => {
    setIntereses((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      await api.put('/me/profile', {
        nombre: form.nombre,
        programa: form.programa,
        semestre: form.semestre ? Number(form.semestre) : undefined,
        competencias: competencias.map((c) => ({
          idCompetencia: c.idCompetencia,
          nivel: c.nivel
        })),
        intereses
      });
      await perfil.reload();
      setToast({ message: 'Perfil actualizado correctamente' });
    } catch (err) {
      setToast({ message: err.message, tone: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const cancelar = () => {
    if (!perfil.data) return;
    const u = perfil.data.usuario;
    setForm({ nombre: u.nombre || '', programa: u.programa || '', semestre: u.semestre || '' });
    setCompetencias(
      perfil.data.competencias.map((c) => ({
        idCompetencia: c.id_competencia,
        nombre: c.nombre,
        nivel: c.nivel_dominio
      }))
    );
    setIntereses(perfil.data.intereses.map((i) => i.id_interes));
  };

  if (perfil.loading) {
    return (
      <div className="stack">
        <Skeleton height={40} width="40%" />
        <Skeleton height={200} />
      </div>
    );
  }
  if (perfil.error) return <div className="alert alert-error">{perfil.error.message}</div>;

  const usuario = perfil.data.usuario;

  return (
    <>
      <PageHead
        eyebrow="ESTUDIANTE"
        title="Mi perfil de competencias"
        actions={
          <>
            <Button variant="ghost" onClick={cancelar}>
              CANCELAR
            </Button>
            <Button onClick={guardar} disabled={guardando}>
              {guardando ? 'GUARDANDO…' : 'GUARDAR CAMBIOS'}
            </Button>
          </>
        }
      />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}

      <div className="split">
        <div className="card">
          <div className="row" style={{ marginBottom: '1.25rem' }}>
            <div className="avatar" style={{ width: 54, height: 54, fontSize: '1rem' }}>
              {iniciales(usuario.nombre)}
            </div>
            <div>
              <h2 style={{ margin: 0 }}>{usuario.nombre}</h2>
              <div className="muted">
                {usuario.programa || 'Programa sin definir'} · Semestre {usuario.semestre || '—'}
              </div>
            </div>
          </div>
          <div className="form-grid">
            <div className="full">
              <Input
                label="Nombre completo"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>
            <Input
              label="Programa"
              value={form.programa}
              onChange={(e) => setForm({ ...form, programa: e.target.value })}
            />
            <Input
              label="Semestre"
              type="number"
              min="1"
              max="12"
              value={form.semestre}
              onChange={(e) => setForm({ ...form, semestre: e.target.value })}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <h2>Intereses</h2>
          </div>
          <p className="muted" style={{ fontSize: '0.82rem' }}>
            Selecciona las áreas que te motivan. Suman al porcentaje de perfil.
          </p>
          <div className="tags">
            {(interesesCat.data?.data || []).map((interes) => {
              const activo = intereses.includes(interes.id_interes);
              return (
                <button
                  key={interes.id_interes}
                  type="button"
                  className={`tag ${activo ? 'green' : ''}`.trim()}
                  style={{ cursor: 'pointer', background: activo ? undefined : '#fff' }}
                  onClick={() => toggleInteres(interes.id_interes)}
                >
                  {activo ? '✓ ' : '+ '}
                  {interes.nombre}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <h2>Competencias</h2>
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            {competencias.length} registradas
          </span>
        </div>
        {competencias.length === 0 ? (
          <p className="muted">Aún no has registrado competencias.</p>
        ) : (
          competencias.map((comp) => (
            <div key={comp.idCompetencia} className="row-between" style={{ marginBottom: '0.5rem' }}>
              <div className="grow">
                <CompetenciaBar nombre={comp.nombre} nivel={comp.nivel} />
              </div>
              <Select
                value={comp.nivel}
                onChange={(e) =>
                  setCompetencias((prev) =>
                    prev.map((c) =>
                      c.idCompetencia === comp.idCompetencia
                        ? { ...c, nivel: Number(e.target.value) }
                        : c
                    )
                  )
                }
              >
                {Object.entries(NIVEL_LABELS).map(([valor, etiqueta]) => (
                  <option key={valor} value={valor}>
                    {etiqueta}
                  </option>
                ))}
              </Select>
              <Button variant="ghost" className="btn-sm" onClick={() => quitar(comp.idCompetencia)}>
                Quitar
              </Button>
            </div>
          ))
        )}

        <div className="row wrap mt-2">
          <Select value={nuevaComp} onChange={(e) => setNuevaComp(e.target.value)}>
            <option value="">Agregar competencia…</option>
            {disponibles.map((comp) => (
              <option key={comp.id_competencia} value={comp.id_competencia}>
                {comp.nombre} ({comp.categoria})
              </option>
            ))}
          </Select>
          <Select value={nuevoNivel} onChange={(e) => setNuevoNivel(e.target.value)}>
            {Object.entries(NIVEL_LABELS).map(([valor, etiqueta]) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </Select>
          <Button variant="outline" onClick={agregar} disabled={!nuevaComp}>
            Agregar
          </Button>
        </div>
        <div className="tags mt-2">
          {competencias.slice(0, 8).map((c) => (
            <Tag key={c.idCompetencia} tone={c.nivel >= 85 ? 'green' : ''}>
              {c.nombre}
            </Tag>
          ))}
        </div>
      </div>
    </>
  );
}
