import { useEffect, useState } from 'react'
import { CheckCircle2, Clock3, ShieldCheck } from 'lucide-react'
import Loading from '../components/Loading'
import Notice from '../components/Notice'
import { useRequest } from '../hooks/useRequest'
import { electionApi, votingApi } from '../services/api'
import { errorMessage, formatDate } from '../utils/format'

export default function StatusPage() {
  const { data: elections, loading, error } = useRequest(electionApi.list, [])
  const [statuses, setStatuses] = useState({})
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (!elections) return undefined
    let active = true
    setChecking(true)
    Promise.all(elections.map(async (election) => {
      try {
        const { data } = await votingApi.status(election.id)
        return [election.id, { hasVoted: Boolean(data.hasVoted) }]
      } catch (requestError) {
        return [election.id, { error: errorMessage(requestError) }]
      }
    })).then((entries) => {
      if (active) setStatuses(Object.fromEntries(entries))
    }).finally(() => {
      if (active) setChecking(false)
    })
    return () => { active = false }
  }, [elections])

  if (loading) return <Loading label="Loading your voting status…" />
  const electionList = elections || []

  return <div className="status-page">
    <div className="page-heading"><div><span className="eyebrow">PRIVATE RECORD</span><h1>Voting status</h1><p>Check whether your participation has been recorded, without revealing your anonymous selection.</p></div></div>
    <div className="vote-security-note"><ShieldCheck size={18} /><span>Your participation status is separate from your ballot choice.</span></div>
    <Notice>{error}</Notice>
    {checking && <p className="muted status-loading"><Clock3 size={15} /> Checking participation for each election…</p>}
    {electionList.length ? <div className="status-list">
      {electionList.map((election) => {
        const status = statuses[election.id]
        return <article className="status-row" key={election.id}>
          <div className="status-election-info">
            <span className={`status-badge ${election.status === 'SCHEDULED' ? 'upcoming' : election.status?.toLowerCase()}`}>{election.status === 'SCHEDULED' ? 'UPCOMING' : election.status}</span>
            <h2>{election.title}</h2>
            <p>{formatDate(election.startsAt)} – {formatDate(election.endsAt)}</p>
          </div>
          <div className="status-result">
            {status?.error
              ? <div><span className="participation-badge unavailable">Status unavailable</span><small>{status.error}</small></div>
              : status
                ? <span className={`participation-badge ${status.hasVoted ? 'voted' : 'not-voted'}`}><CheckCircle2 size={16} />{status.hasVoted ? 'Voted' : 'Not Voted'}</span>
                : <span className="participation-badge checking"><Clock3 size={16} />Checking</span>}
          </div>
        </article>
      })}
    </div> : !error && <div className="empty-state">No elections are available yet.</div>}
  </div>
}
