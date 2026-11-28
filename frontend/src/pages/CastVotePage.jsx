import { useState } from 'react'
import { CheckCircle2, ShieldCheck, Vote } from 'lucide-react'
import Loading from '../components/Loading'
import Notice from '../components/Notice'
import { useRequest } from '../hooks/useRequest'
import { electionApi, votingApi } from '../services/api'
import { errorMessage, formatDate } from '../utils/format'

export default function CastVotePage() {
  const { data, loading, error } = useRequest(electionApi.list, [])
  const [activeElectionId, setActiveElectionId] = useState(null)
  const [selectedCandidateId, setSelectedCandidateId] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState('')
  const [submittedElections, setSubmittedElections] = useState({})

  if (loading) return <Loading label="Loading open elections…" />

  const elections = (data || [])
    .filter((election) => election.status === 'OPEN')
    .sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt))
  const activeElection = elections.find((election) => election.id === activeElectionId)
  const selectedCandidate = activeElection?.candidates?.find((candidate) => String(candidate.id) === selectedCandidateId)

  function startVoting(electionId) {
    setActiveElectionId(electionId)
    setSelectedCandidateId('')
    setConfirming(false)
    setProblem('')
  }

  function cancelVoting() {
    setActiveElectionId(null)
    setSelectedCandidateId('')
    setConfirming(false)
    setProblem('')
  }

  async function submitVote() {
    if (!activeElection || !selectedCandidateId) return
    setSubmitting(true)
    setProblem('')
    try {
      await votingApi.cast(Number(activeElection.id), Number(selectedCandidateId))
      setSubmittedElections((submitted) => ({ ...submitted, [activeElection.id]: true }))
      cancelVoting()
    } catch (requestError) {
      setProblem(errorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="cast-vote-page">
    <div className="page-heading">
      <div><span className="eyebrow">YOUR CIVIC SPACE</span><h1>Cast your vote</h1><p>Choose an open election to review its candidates and cast your ballot.</p></div>
    </div>
    <div className="vote-security-note"><ShieldCheck size={18} /><span>Your ballot is private. Review your selection carefully before confirming; submitted votes cannot be changed.</span></div>
    <Notice>{error}</Notice>
    {problem && <Notice>{problem}</Notice>}
    {elections.length ? <div className="election-grid">
      {elections.map((election) => {
        const active = election.id === activeElectionId
        const submitted = Boolean(submittedElections[election.id])
        return <article className="election-card open-election-card" key={election.id}>
          <div className="card-top"><span className="status-badge open">OPEN</span><Vote size={18} /></div>
          <h3>{election.title}</h3>
          <p>{election.description || 'Community election'}</p>
          <div className="card-meta"><span>Voting closes</span><strong>{formatDate(election.endsAt)}</strong></div>
          {submitted ? <Notice type="success">Your ballot has been recorded.</Notice> : active ? <>
            <h3>Choose an option</h3>
            <div className="candidate-list">{(election.candidates || []).map((candidate) => <div className={`candidate-option ${selectedCandidateId === String(candidate.id) ? 'selected' : ''}`} key={candidate.id}>
              <input id={`candidate-${election.id}-${candidate.id}`} type="radio" name={`candidate-${election.id}`} value={candidate.id} checked={selectedCandidateId === String(candidate.id)} onChange={(event) => setSelectedCandidateId(event.target.value)} disabled={confirming || submitting} />
              <label htmlFor={`candidate-${election.id}-${candidate.id}`}><strong>{candidate.name}</strong><small>{candidate.party || 'Independent'}{candidate.manifesto ? ` · ${candidate.manifesto}` : ''}</small></label>
              <CheckCircle2 size={19} />
            </div>)}</div>
            {confirming ? <>
              <div className="vote-confirmation">
                <span className="eyebrow">FINAL CONFIRMATION</span>
                <p>You are voting for <strong>{selectedCandidate?.name}</strong> in <strong>{election.title}</strong>.</p>
                <p>Your anonymous ballot cannot be changed after submission.</p>
              </div>
              <div className="heading-actions">
                <button className="button secondary" type="button" onClick={() => setConfirming(false)} disabled={submitting}>Back</button>
                <button className="button primary" type="button" onClick={submitVote} disabled={submitting}>{submitting ? 'Submitting securely…' : 'Confirm and submit vote'}</button>
              </div>
            </> : <div className="heading-actions">
              <button className="button secondary" type="button" onClick={cancelVoting}>Cancel</button>
              <button className="button primary" type="button" onClick={() => setConfirming(true)} disabled={!selectedCandidateId}>Review vote</button>
            </div>}
          </> : <button className="button primary" type="button" onClick={() => startVoting(election.id)}>Vote Now</button>}
        </article>
      })}
    </div> : <div className="empty-state">There are no elections open for voting right now.</div>}
  </div>
}
