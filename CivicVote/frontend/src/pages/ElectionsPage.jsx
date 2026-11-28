import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import Loading from '../components/Loading'
import Notice from '../components/Notice'
import { useAuth } from '../context/AuthContext'
import { useRequest } from '../hooks/useRequest'
import { electionApi } from '../services/api'
import { formatDate } from '../utils/format'
export default function ElectionsPage() {
  const { user } = useAuth(); const { data, loading, error } = useRequest(electionApi.list, []); const [search, setSearch] = useState('')
  if (loading) return <Loading />
  const elections = (data || [])
    .filter((e) => `${e.title} ${e.status === 'SCHEDULED' ? 'UPCOMING' : e.status}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const openFirst = Number(b.status === 'OPEN') - Number(a.status === 'OPEN')
      return openFirst || Date.parse(a.endsAt) - Date.parse(b.endsAt)
    })
  return <div className="elections-page"><div className="page-heading"><div><span className="eyebrow">COMMUNITY</span><h1>Elections</h1><p>Explore upcoming and active elections in your community.</p></div>{user?.role === 'ADMIN' && <Link className="button primary" to="/admin/elections/new">Create election</Link>}</div><Notice>{error}</Notice><div className="toolbar"><label className="search-box"><Search size={18} /><input placeholder="Search elections" value={search} onChange={(e) => setSearch(e.target.value)} /></label><span className="muted">{elections.length} elections</span></div><div className="table-wrap elections-table"><table><thead><tr><th>Election</th><th>Status</th><th>Voting period</th></tr></thead><tbody>{elections.map((e) => <tr key={e.id}><td><strong>{e.title}</strong><small>{e.description}</small></td><td><span className={`status-badge ${e.status === 'SCHEDULED' ? 'upcoming' : e.status?.toLowerCase()}`}>{e.status === 'SCHEDULED' ? 'UPCOMING' : e.status}</span></td><td>{formatDate(e.startsAt)} – {formatDate(e.endsAt)}</td></tr>)}</tbody></table>{!elections.length && <div className="empty-state">No matching elections found.</div>}</div></div>
}
