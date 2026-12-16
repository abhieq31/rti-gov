'use client';

import { useState } from 'react';

export function CitizenStart() {
  const [need, setNeed] = useState('');
  const [attempted, setAttempted] = useState(false);
  const examples = [
    'Road repair estimate near my home',
    'Inspection report for my railway station',
    'Status and file noting of my pension case',
  ];
  return (
    <form className="citizen-start" action="/request" onSubmit={(event) => { if (need.trim().length < 12) { event.preventDefault(); setAttempted(true); } }}>
      <label htmlFor="citizen-need">What information do you want?</label>
      <textarea
        aria-describedby={attempted ? 'citizen-need-error' : undefined}
        aria-invalid={attempted && need.trim().length < 12}
        id="citizen-need"
        name="need"
        value={need}
        onChange={(event) => { setNeed(event.target.value); if (event.target.value.trim().length >= 12) setAttempted(false); }}
        placeholder="For example: Give me the inspection reports for the road repaired outside my home last year."
        rows={3}
      />
      {attempted && need.trim().length < 12 && <p className="citizen-start-error" id="citizen-need-error" role="alert">Describe the record in at least 12 characters.</p>}
      <div className="citizen-start-actions">
        <span><i aria-hidden="true">✓</i> No reason. No Aadhaar. Plain language is enough.</span>
        <button type="submit">Start my request <b>→</b></button>
      </div>
      <div className="example-prompts"><span>Try an example</span>{examples.map((example) => <button key={example} type="button" onClick={() => { setNeed(example); setAttempted(false); }}>{example}</button>)}</div>
    </form>
  );
}
