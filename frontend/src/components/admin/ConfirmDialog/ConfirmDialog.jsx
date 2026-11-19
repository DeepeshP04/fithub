import { AlertTriangle } from 'lucide-react';
import './ConfirmDialog.css';
export default function ConfirmDialog({ title='Delete this record?', message='This action cannot be undone.', onCancel, onConfirm, busy=false }) {
  return <div className="admin-dialog-backdrop" role="presentation" onMouseDown={(event)=>event.target===event.currentTarget&&!busy&&onCancel()}>
    <section className="admin-confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <span className="admin-confirm__icon"><AlertTriangle size={20}/></span><h2 id="confirm-title">{title}</h2><p>{message}</p>
      <div><button className="admin-button admin-button--secondary" onClick={onCancel} disabled={busy}>Cancel</button><button className="admin-button admin-button--danger" onClick={onConfirm} disabled={busy}>{busy?'Deleting…':'Delete'}</button></div>
    </section>
  </div>;
}
