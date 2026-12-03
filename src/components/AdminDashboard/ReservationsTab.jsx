import React, { useState, useEffect } from 'react';
import { getAllReservations, updateReservationStatus } from '../../lib/reservationService';
import { exportReservationsToExcel } from '../../lib/exportExcel';
import { Download, RefreshCw } from 'lucide-react';

export default function ReservationsTab() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingRef, setUpdatingRef] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAllReservations();
      setReservations(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (reference, nextStatus) => {
    setUpdatingRef(reference);
    try {
      await updateReservationStatus(reference, nextStatus);
      setReservations(prev =>
        prev.map(r => (r.reference === reference ? { ...r, statut: nextStatus } : r))
      );
    } catch (err) {
      alert(err.message || 'Impossible de modifier le statut.');
    } finally {
      setUpdatingRef('');
    }
  };

  const totalGuests = reservations.reduce((acc, r) => acc + (r.personnes || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-background/60 p-4">
          <span className="text-xs text-muted-foreground block">Total Réservations</span>
          <strong className="text-2xl font-serif text-foreground">{reservations.length}</strong>
        </div>
        <div className="rounded-2xl border border-border bg-background/60 p-4">
          <span className="text-xs text-muted-foreground block">Couverts Prévus</span>
          <strong className="text-2xl font-serif text-primary">{totalGuests}</strong>
        </div>
        <div className="rounded-2xl border border-border bg-background/60 p-4 col-span-2 sm:col-span-1">
          <span className="text-xs text-muted-foreground block">Confirmées / Honorées</span>
          <strong className="text-2xl font-serif text-emerald-400">
            {reservations.filter(r => r.statut !== 'ANNULE').length}
          </strong>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-between items-center">
        <button
          onClick={loadData}
          className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground hover:border-primary"
        >
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Actualiser
        </button>

        <button
          onClick={() => exportReservationsToExcel(reservations)}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-primary-hover"
        >
          <Download className="size-4" /> Exporter en Excel (.xlsx)
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-background/50">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-secondary/50 text-muted-foreground uppercase font-bold tracking-wider">
            <tr>
              <th className="p-3">Réf</th>
              <th className="p-3">Client</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Date</th>
              <th className="p-3">Heure</th>
              <th className="p-3">Couverts</th>
              <th className="p-3">Occasion</th>
              <th className="p-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 text-foreground">
            {reservations.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-8 text-center text-muted-foreground">
                  Aucune réservation enregistrée.
                </td>
              </tr>
            ) : (
              reservations.map(r => (
                <tr key={r.reference} className="hover:bg-secondary/30">
                  <td className="p-3 font-mono font-bold text-primary">{r.reference}</td>
                  <td className="p-3 font-semibold">{r.nom}</td>
                  <td className="p-3">{r.telephone}</td>
                  <td className="p-3">{r.date}</td>
                  <td className="p-3 font-bold">{r.heure}</td>
                  <td className="p-3">{r.personnes} pers.</td>
                  <td className="p-3">{r.occasion || 'Standard'}</td>
                  <td className="p-3">
                    <select
                      value={r.statut || 'CONFIRME'}
                      disabled={updatingRef === r.reference}
                      onChange={e => handleStatusChange(r.reference, e.target.value)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold border border-border bg-card focus:outline-none ${
                        r.statut === 'ANNULE'
                          ? 'text-red-400'
                          : r.statut === 'HONORE'
                          ? 'text-gold'
                          : 'text-emerald-400'
                      }`}
                    >
                      <option value="CONFIRME">CONFIRME</option>
                      <option value="HONORE">HONORE</option>
                      <option value="NO_SHOW">NO_SHOW</option>
                      <option value="ANNULE">ANNULE</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
