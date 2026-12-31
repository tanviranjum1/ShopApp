import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import Meta from './Meta';

export function Actions({ to, record, remove }) {
  return <div className="record-actions">
    <Link className="btn btn-light" to={to} aria-label={`Edit ${record.name}`}>Edit</Link>
    <button className="icon-button" type="button" onClick={() => remove(record._id)}
      aria-label={`Delete ${record.name}`} title="Delete"><Icon name="trash" size={17}/></button>
  </div>;
}

export function Badge({ active, children }) {
  return <span className={`record-status status-${active ? 'success' : 'warning'}`}>{children}</span>;
}

export default function Directory({ title, rows = [], columns, searchable, placeholder, children }) {
  const [query, setQuery] = useState('');
  const matches = rows.filter(row => searchable(row).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="directory">
    <Meta title={title + ' | Store workspace'} />
    <div className="section-heading">
      <div><p className="eyebrow">STORE WORKSPACE</p><h1>{title}<span className="heading-dot">.</span></h1></div>
      {children}
    </div>
    <div className="panel">
      <div className="record-toolbar">
        <label><Icon name="search" size={18}/><input type="search" placeholder={placeholder} aria-label={placeholder}
          value={query} onChange={event => setQuery(event.target.value)} /></label>
        <span className="muted" role="status">{matches.length} of {rows.length}</span>
      </div>
      {matches.length ? <table aria-label={title}>
        <thead><tr>{columns.map(([label]) => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{matches.map(row => <tr key={row._id}>{columns.map(([label, render]) =>
          <td key={label}><span className="field-caption" aria-hidden="true">{label}</span><div>{render(row)}</div></td>
        )}</tr>)}</tbody>
      </table> : <div className="empty-state compact-empty">
        <h2>{query ? 'No matches' : 'No records yet'}</h2>
        {query && <button className="btn btn-light" onClick={() => setQuery('')}>Clear search</button>}
      </div>}
    </div>
  </section>;
}
