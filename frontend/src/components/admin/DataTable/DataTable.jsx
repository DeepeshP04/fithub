import { Pencil, Trash2 } from 'lucide-react';
import './DataTable.css';

const pretty = (value, boolean = false) => {
  if (value === null || value === undefined || value === '') return '—';
  if (boolean) return value === true || value === 1 || value === '1' ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};
const statusClass=(value)=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'-');

export default function DataTable({ columns, items, onEdit, onDelete, canEdit, canDelete, canCreate, emptyLabel='No records found.' }) {
  return <div className="admin-table-wrap">
    <table className="admin-table">
      <thead><tr>{columns.map((column)=><th key={column.key}>{column.label}</th>)}<th className="admin-table__actions">Actions</th></tr></thead>
      <tbody>{items.map((item)=>(
        <tr key={item.id}>
          {columns.map((column)=>{
            const value=item[column.key];
            return <td key={column.key} className={column.wide?'admin-table__wide':''}>
              {column.key==='image_url'||column.key==='cover_image'||column.key==='profile_image'
                ? value ? <img className="admin-table__thumb" src={value} alt=""/> : '—'
                : column.boolean ? <span className={`admin-status admin-status--${statusClass(pretty(value,true))}`}>{pretty(value,true)}</span>
                : column.status ? <span className={`admin-status admin-status--${statusClass(value)}`}>{pretty(value).replaceAll('_',' ')}</span>
                : <span title={pretty(value)}>{pretty(value)}</span>}
            </td>;
          })}
          <td className="admin-table__actions">
            {canEdit&&<button onClick={()=>onEdit(item)} aria-label={`Edit ${item.name||item.title||item.question||item.id}`}><Pencil size={15}/></button>}
            {canDelete&&<button onClick={()=>onDelete(item)} aria-label={`Delete ${item.name||item.title||item.id}`}><Trash2 size={15}/></button>}
          </td>
        </tr>
      ))}</tbody>
    </table>
    {items.length===0&&<div className="admin-table__empty"><strong>Nothing to show yet</strong><span>{emptyLabel}</span>{canCreate&&<small>Use “Add new” to create your first entry.</small>}</div>}
  </div>;
}
