'use client'

import { useState } from 'react'
import { Pencil, Trash2, Plus, Loader2, Check, X } from 'lucide-react'
import WeatherIcon from './WeatherIcon'

interface WeatherRecord {
  id: number
  location: string
  latitude: number
  longitude: number
  startDate: string
  endDate: string
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  tempMin: number | null
  tempMax: number | null
  source: string
  description: string
  iconCode: string
  createdAt: string
}

function SourceChip({ source }: { source: string }) {
  const forecast = source === 'forecast'
  return (
    <span
      className="inline-block font-mono-ui text-[0.6rem] tracking-wider uppercase px-1.5 py-0.5 border border-hairline"
      style={forecast ? { background: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' } : undefined}
      title={forecast
        ? 'Temperature averaged from the forecast across your date range'
        : 'Live snapshot taken when the record was saved (range outside the 5-day forecast)'}
    >
      {forecast ? 'Forecast avg' : 'Live snapshot'}
    </span>
  )
}

interface Props {
  initialRecords: WeatherRecord[]
}

interface FormState {
  location: string
  startDate: string
  endDate: string
}

export default function WeatherHistory({ initialRecords }: Props) {
  const [records, setRecords] = useState<WeatherRecord[]>(initialRecords)
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState<FormState>({ location: '', startDate: '', endDate: '' })
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<FormState>({ location: '', startDate: '', endDate: '' })
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)

  async function handleCreate() {
    setCreateError('')
    setCreateLoading(true)
    try {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      })
      const data = await res.json()
      if (!res.ok) { setCreateError(data.error ?? 'Create failed'); return }
      setRecords(prev => [data, ...prev])
      setCreateForm({ location: '', startDate: '', endDate: '' })
      setShowCreate(false)
    } catch {
      setCreateError('Network error')
    } finally {
      setCreateLoading(false)
    }
  }

  function startEdit(r: WeatherRecord) {
    setEditId(r.id)
    setEditError('')
    setEditForm({
      location: r.location,
      startDate: r.startDate.slice(0, 10),
      endDate: r.endDate.slice(0, 10),
    })
  }

  async function handleEdit() {
    if (!editId) return
    setEditError('')
    setEditLoading(true)
    try {
      const res = await fetch(`/api/records/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) { setEditError(data.error ?? 'Update failed'); return }
      setRecords(prev => prev.map(r => r.id === editId ? data : r))
      setEditId(null)
    } catch {
      setEditError('Network error')
    } finally {
      setEditLoading(false)
    }
  }

  async function handleDelete(id: number) {
    setDeleteId(id)
    try {
      const res = await fetch(`/api/records/${id}`, { method: 'DELETE' })
      if (!res.ok) { alert('Delete failed'); return }
      setRecords(prev => prev.filter(r => r.id !== id))
    } finally {
      setDeleteId(null)
    }
  }

  const inputCls = 'w-full border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder-ink-faint font-mono-ui focus:border-ink outline-none transition-colors'

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="label">{records.length} {records.length === 1 ? 'record' : 'records'} on file</p>
        <button
          onClick={() => setShowCreate(s => !s)}
          className="flex items-center gap-2 px-4 h-11 border border-hairline bg-surface text-ink text-sm hover:border-ink hover:bg-ink hover:text-paper active:translate-y-px transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} /> Add Record
        </button>
      </div>

      {showCreate && (
        <div className="mb-6 frame bg-surface p-5">
          <p className="label mb-1">New Weather Record</p>
          <p className="text-xs text-ink-muted mb-4 max-w-xl leading-relaxed">
            The temperature is averaged from the forecast across your date range when it falls within the next ~5 days;
            past or far-future ranges store a live snapshot instead.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label block mb-1.5">Location</label>
              <input
                className={inputCls}
                placeholder="City, zip, landmark..."
                value={createForm.location}
                onChange={e => setCreateForm(f => ({ ...f, location: e.target.value }))}
              />
            </div>
            <div>
              <label className="label block mb-1.5">Start Date</label>
              <input
                type="date"
                className={inputCls}
                value={createForm.startDate}
                onChange={e => setCreateForm(f => ({ ...f, startDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="label block mb-1.5">End Date</label>
              <input
                type="date"
                className={inputCls}
                value={createForm.endDate}
                onChange={e => setCreateForm(f => ({ ...f, endDate: e.target.value }))}
              />
            </div>
          </div>
          {createError && <p className="mt-3 font-mono-ui text-sm text-accent">{createError}</p>}
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleCreate}
              disabled={createLoading || !createForm.location || !createForm.startDate || !createForm.endDate}
              className="px-5 h-10 bg-ink text-paper text-sm font-medium hover:bg-ink/90 active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
            >
              {createLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save
            </button>
            <button
              onClick={() => { setShowCreate(false); setCreateError('') }}
              className="px-5 h-10 border border-hairline bg-paper text-ink text-sm hover:border-ink transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {records.length === 0 ? (
        <div className="text-center py-16 frame bg-surface">
          <p className="label">No records yet — add one above</p>
        </div>
      ) : (
        <div className="overflow-x-auto frame bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-hairline">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-left [&>th]:label">
                <th>Location</th>
                <th>Date Range</th>
                <th>Weather</th>
                <th>Temp</th>
                <th>Humidity</th>
                <th>Wind</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {records.map(r => (
                <tr key={r.id} className="hover:bg-paper transition-colors">
                  <td className="px-4 py-3 font-medium text-ink">
                    {editId === r.id ? (
                      <input
                        type="text"
                        data-edit="location"
                        className="border border-hairline bg-paper px-2 py-1 text-sm text-ink font-mono-ui w-40 focus:border-ink outline-none"
                        value={editForm.location}
                        onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                      />
                    ) : r.location}
                  </td>
                  <td className="px-4 py-3 text-ink-muted font-mono-ui text-xs">
                    {editId === r.id ? (
                      <div className="flex gap-1">
                        <input type="date" className="border border-hairline bg-paper px-2 py-1 text-xs text-ink" value={editForm.startDate} onChange={e => setEditForm(f => ({ ...f, startDate: e.target.value }))} />
                        <input type="date" className="border border-hairline bg-paper px-2 py-1 text-xs text-ink" value={editForm.endDate} onChange={e => setEditForm(f => ({ ...f, endDate: e.target.value }))} />
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <span className="block">{new Date(r.startDate).toLocaleDateString()} – {new Date(r.endDate).toLocaleDateString()}</span>
                        <SourceChip source={r.source} />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <WeatherIcon code={r.iconCode} className="w-5 h-5 text-ink-muted" strokeWidth={1.5} />
                      <span className="capitalize text-ink-muted text-xs">{r.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-display font-semibold text-ink tabular-nums">{Math.round(r.temperature)}°</div>
                    {r.tempMin != null && r.tempMax != null && (
                      <div className="font-mono-ui text-[0.65rem] text-ink-faint tabular-nums mt-0.5">
                        {Math.round(r.tempMax)}/{Math.round(r.tempMin)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted font-mono-ui text-xs">{r.humidity}%</td>
                  <td className="px-4 py-3 text-ink-muted font-mono-ui text-xs">{r.windSpeed} m/s</td>
                  <td className="px-4 py-3">
                    {editId === r.id ? (
                      <div className="flex items-center gap-1">
                        {editError && <span className="text-accent text-xs mr-1 font-mono-ui">{editError}</span>}
                        <button onClick={handleEdit} disabled={editLoading} className="p-1.5 text-ink hover:bg-ink hover:text-paper transition-colors">
                          {editLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setEditId(null)} className="p-1.5 text-ink-faint hover:bg-ink hover:text-paper transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-1">
                        <button onClick={() => startEdit(r)} className="p-1.5 text-ink-muted hover:bg-ink hover:text-paper transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          disabled={deleteId === r.id}
                          className="p-1.5 text-ink-muted hover:bg-accent hover:text-paper transition-colors"
                          title="Delete"
                        >
                          {deleteId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
