import { ChevronLeft, ChevronRight } from 'lucide-react';
import './AdminPagination.css';
export default function AdminPagination({ page=1, pages=0, total=0, onChange }) {
  return <div className="admin-pagination"><span>{total} record{total===1?'':'s'} · Page {pages? page:0} of {pages}</span><div><button disabled={page<=1} onClick={()=>onChange(page-1)} aria-label="Previous page"><ChevronLeft size={16}/></button><button disabled={page>=pages} onClick={()=>onChange(page+1)} aria-label="Next page"><ChevronRight size={16}/></button></div></div>;
}
