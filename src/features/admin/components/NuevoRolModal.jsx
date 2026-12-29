// src/features/admin/components/NuevoRolModal.jsx
import { useState } from 'react';
import { ROLES, SPECIALTIES } from '../constants/tallerCatalog';
import styles from './NuevoRolModal.module.css';

export default function NuevoRolModal({ onClose, onCreate }) {
  const [nombre, setNombre] = useState('');
  const [role, setRole] = useState(ROLES.MECANICO);
  const [specialtyId, setSpecialtyId] = useState(SPECIALTIES[0].id);

  const handleSubmit = (e) => {
    e.preventDefault();
    const limpio = nombre.trim();
    if (!limpio) return;

    onCreate({
      nombre: limpio,
      role,
      specialtyId: role === ROLES.MECANICO ? specialtyId : null,
    });
    onClose();
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>Alta de usuario / rol</h2>

        <form onSubmit={handleSubmit}>
          <label className={styles.field}>
            Nombre y apellido
            <input
              className={styles.input}
              type="text"
              placeholder="Ej: Lucas Maidana"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </label>

          <label className={styles.field}>
            Rol
            <select
              className={styles.select}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value={ROLES.MECANICO}>Mecánico</option>
              <option value={ROLES.ADMIN}>Administrador</option>
            </select>
          </label>

          {role === ROLES.MECANICO && (
            <label className={styles.field}>
              Especialidad
              <select
                className={styles.select}
                value={specialtyId}
                onChange={(e) => setSpecialtyId(e.target.value)}
              >
                {SPECIALTIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.btnCancel} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnSave}>
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}