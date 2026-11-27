import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { ESTADOS_PROYECTO, PESO_LABELS } from '../../services/roles.js';
import {
  Button,
  Input,
  PageHead,
  Select,
  Skeleton,
  Textarea,
  Toast
} from '../../components/ui.jsx';

const FORM_VACIO = {
  titulo: '',
  descripcion: '',
  area: '',
  duracionSemanas: '',
  cupos: 1,
  estado: 'BORRADOR'
};

export default function ProjectForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const catalogo = useApi('/catalog/competencias');
  const proyecto = useApi(id ? `/projects/${id}` : null);
  const [form, setForm] = useState(FORM_VACIO);
  const [requisitos, setRequisitos] = useState([{ idCompetencia: '', peso: 'OBLIGATORIO' }]);
  const [toast, setToast] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!proyecto.data?.proyecto) return;
    const p = proyecto.data.proyecto;
    setForm({
      titulo: p.titulo || '',
      descripcion: p.descripcion || '',
      area: p.area || '',
      duracionSemanas: p.duracion_semanas || '',
      cupos: p.cupos || 1,
      estado: p.estado || 'BORRADOR'
    });
    setRequisitos(
      (p.requisitos || []).map((r) => ({ idCompetencia: r.idCompetencia, peso: r.peso }))
    );
  }, [proyecto.data]);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const actualizarRequisito = (index, campo, valor) => {
    setRequisitos((prev) =>
      prev.map((req, i) => (i === index ? { ...req, [campo]: valor } : req))
    );
  };

  const agregarRequisito = () => {
    if (requisitos.length >= 20) return;
    setRequisitos((prev) => [...prev, { idCompetencia: '', peso: 'DESEABLE' }]);
  };

  const quitarRequisito = (index) => {
    setRequisitos((prev) => prev.filter((_, i) => i !== index));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setToast(null);
    const reqs = requisitos
      .filter((r) => r.idCompetencia)
      .map((r) => ({ idCompetencia: Number(r.idCompetencia), peso: r.peso }));
    if (reqs.length === 0) {
      setToast({ message: 'Agrega al menos un requisito', tone: 'error' });
      return;
    }
    setGuardando(true);
    const payload = {
      titulo: form.titulo,
      descripcion: form.descripcion,
      area: form.area,
      cupos: Number(form.cupos),
      estado: form.estado,
      duracionSemanas: form.duracionSemanas ? Number(form.duracionSemanas) : undefined,
      requisitos: reqs
    };
    try {
      if (id) {
        await api.put(`/projects/${id}`, payload);
      } else {
        await api.post('/projects', payload);
      }
      navigate('/docente');
    } catch (err) {
      setToast({ message: err.message, tone: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  if (id && proyecto.loading) return <Skeleton height={260} />;

  return (
    <>
      <PageHead
        eyebrow="DOCENTE"
        title={id ? 'Editar proyecto' : 'Nuevo proyecto'}
        actions={
          <Button variant="ghost" onClick={() => navigate('/docente')}>
            Cancelar
          </Button>
        }
      />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
      <form onSubmit={guardar}>
        <div className="card">
          <div className="card-title">
            <h2>Datos del proyecto</h2>
          </div>
          <div className="form-grid">
            <div className="full">
              <Input
                label="Título"
                name="titulo"
                value={form.titulo}
                onChange={cambiar}
                required
                minLength={3}
              />
            </div>
            <div className="full">
              <Textarea
                label="Descripción"
                name="descripcion"
                value={form.descripcion}
                onChange={cambiar}
                required
                minLength={10}
              />
            </div>
            <Input label="Área" name="area" value={form.area} onChange={cambiar} required />
            <Input
              label="Duración (semanas)"
              name="duracionSemanas"
              type="number"
              min="1"
              value={form.duracionSemanas}
              onChange={cambiar}
            />
            <Input
              label="Cupos"
              name="cupos"
              type="number"
              min="1"
              value={form.cupos}
              onChange={cambiar}
              required
            />
            <Select label="Estado" name="estado" value={form.estado} onChange={cambiar}>
              {ESTADOS_PROYECTO.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <h2>Requisitos de competencia</h2>
            <Button type="button" variant="outline" className="btn-sm" onClick={agregarRequisito}>
              + Agregar requisito
            </Button>
          </div>
          {requisitos.map((req, index) => (
            <div className="requisito-row" key={index}>
              <Select
                value={req.idCompetencia}
                onChange={(e) => actualizarRequisito(index, 'idCompetencia', e.target.value)}
              >
                <option value="">Selecciona competencia…</option>
                {(catalogo.data?.data || []).map((comp) => (
                  <option key={comp.id_competencia} value={comp.id_competencia}>
                    {comp.nombre}
                  </option>
                ))}
              </Select>
              <Select
                value={req.peso}
                onChange={(e) => actualizarRequisito(index, 'peso', e.target.value)}
              >
                {Object.entries(PESO_LABELS).map(([valor, etiqueta]) => (
                  <option key={valor} value={valor}>
                    {etiqueta}
                  </option>
                ))}
              </Select>
              <Button
                type="button"
                variant="ghost"
                className="btn-sm"
                onClick={() => quitarRequisito(index)}
                disabled={requisitos.length === 1}
              >
                ✕
              </Button>
            </div>
          ))}
          <div className="form-actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : id ? 'GUARDAR CAMBIOS' : 'CREAR PROYECTO'}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
