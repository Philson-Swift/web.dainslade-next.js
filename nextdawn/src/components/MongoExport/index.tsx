'use client'

import React, { useEffect, useState } from 'react'

import './index.scss'

const MongoExport: React.FC = () => {
  const [collections, setCollections] = useState<string[]>([])
  const [selectedCollections, setSelectedCollections] = useState<string[]>([])
  const [loadingCollections, setLoadingCollections] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const loadCollections = async () => {
      try {
        const response = await fetch('/api/mongo-export', {
          credentials: 'include',
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Unable to load collections (${response.status}).`)
        }

        const data: unknown = await response.json()
        if (
          typeof data !== 'object' ||
          data === null ||
          !('collections' in data) ||
          !Array.isArray(data.collections) ||
          !data.collections.every((collection) => typeof collection === 'string')
        ) {
          throw new Error('The server returned an invalid collections list.')
        }

        setCollections(data.collections)
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load collections.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingCollections(false)
        }
      }
    }

    void loadCollections()

    return () => controller.abort()
  }, [])

  const handleExport = async () => {
    if (selectedCollections.length === 0 || exporting) return

    setExporting(true)
    setError('')

    try {
      for (const collection of selectedCollections) {
        const response = await fetch(
          `/api/mongo-export?collection=${encodeURIComponent(collection)}`,
          { credentials: 'include' },
        )

        if (!response.ok) {
          throw new Error(`Unable to export "${collection}" (${response.status}).`)
        }

        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${collection}.jsonl`
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : 'Unable to export collection.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="mongo-export" aria-labelledby="mongo-export-heading">
      <h3 id="mongo-export-heading">Export</h3>
      <p>mongoexport prototype</p>
      <fieldset className="mongo-export__list" disabled={loadingCollections || exporting}>
        <legend>Tables</legend>
        {collections.map((collection) => (
          <label className="mongo-export__item" key={collection}>
            <input
              type="checkbox"
              checked={selectedCollections.includes(collection)}
              onChange={(event) =>
                setSelectedCollections((selected) =>
                  event.target.checked
                    ? [...selected, collection]
                    : selected.filter((item) => item !== collection),
                )
              }
            />
            {collection}
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        onClick={handleExport}
        disabled={loadingCollections || exporting || selectedCollections.length === 0}
      >
        {exporting ? 'Exporting...' : 'Export selected'}
      </button>
      {loadingCollections && <p role="status">Loading collections...</p>}
      {!loadingCollections && collections.length === 0 && <p>No collections are available.</p>}
      {error && (
        <p className="mongo-export__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

export default MongoExport
