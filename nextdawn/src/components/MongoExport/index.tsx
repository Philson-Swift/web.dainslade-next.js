'use client'

import React, { useEffect, useState } from 'react'

import './index.scss'

type ImportResult = {
  collection: string
  created: number
  updated: number
  imported: number
  failed: number
  errors: { line: number; message: string }[]
}

const isImportResult = (value: unknown): value is ImportResult =>
  typeof value === 'object' &&
  value !== null &&
  'collection' in value &&
  typeof value.collection === 'string' &&
  'created' in value &&
  typeof value.created === 'number' &&
  'updated' in value &&
  typeof value.updated === 'number' &&
  'imported' in value &&
  typeof value.imported === 'number' &&
  'failed' in value &&
  typeof value.failed === 'number' &&
  'errors' in value &&
  Array.isArray(value.errors)

const MongoExport: React.FC = () => {
  const [collections, setCollections] = useState<string[]>([])
  const [selectedCollections, setSelectedCollections] = useState<string[]>([])
  const [importableCollections, setImportableCollections] = useState<string[]>([])
  const [selectedImportCollections, setSelectedImportCollections] = useState<string[]>([])
  const [importFiles, setImportFiles] = useState<Record<string, File>>({})
  const [importResults, setImportResults] = useState<string[]>([])
  const [loadingCollections, setLoadingCollections] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const loadCollections = async () => {
      try {
        const [exportResponse, importResponse] = await Promise.all([
          fetch('/api/mongo-export', {
            credentials: 'include',
            signal: controller.signal,
          }),
          fetch('/api/data-import', {
            credentials: 'include',
            signal: controller.signal,
          }),
        ])

        if (!exportResponse.ok || !importResponse.ok) {
          throw new Error('Unable to load collections.')
        }

        const [exportData, importData]: [unknown, unknown] = await Promise.all([
          exportResponse.json(),
          importResponse.json(),
        ])

        const isCollectionList = (value: unknown): value is { collections: string[] } =>
          typeof value === 'object' &&
          value !== null &&
          'collections' in value &&
          Array.isArray(value.collections) &&
          value.collections.every((collection) => typeof collection === 'string')

        if (!isCollectionList(exportData) || !isCollectionList(importData)) {
          throw new Error('The server returned an invalid collections list.')
        }

        setCollections(exportData.collections)
        setImportableCollections(importData.collections)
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
    if (selectedCollections.length === 0 || exporting || importing) return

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

  const handleImport = async () => {
    if (selectedImportCollections.length === 0 || exporting || importing) return

    const missingFiles = selectedImportCollections.filter((collection) => !importFiles[collection])
    if (missingFiles.length > 0) {
      setError(`Choose a JSONL file for each selected collection: ${missingFiles.join(', ')}.`)
      return
    }

    setImporting(true)
    setError('')
    setImportResults([])
    const results: string[] = []

    try {
      for (const collection of selectedImportCollections) {
        const body = new FormData()
        body.set('collection', collection)
        const file = importFiles[collection]
        if (!file) {
          results.push(`${collection}: choose a JSONL file before importing.`)
          setImportResults([...results])
          continue
        }
        body.set('file', file)

        try {
          const response = await fetch('/api/data-import', {
            method: 'POST',
            credentials: 'include',
            body,
          })
          const data: unknown = await response.json()

          if (!isImportResult(data)) {
            const serverError =
              typeof data === 'object' &&
              data !== null &&
              'error' in data &&
              typeof data.error === 'string'
                ? data.error
                : `The server returned an invalid result (${response.status}).`
            throw new Error(serverError)
          }

          const summary =
            `${collection}: ${data.created} created, ${data.updated} updated, ` +
            `${data.failed} failed.`
          results.push(summary)
          for (const item of data.errors) {
            if (
              typeof item === 'object' &&
              item !== null &&
              'line' in item &&
              typeof item.line === 'number' &&
              'message' in item &&
              typeof item.message === 'string'
            ) {
              results.push(`${collection}, line ${item.line}: ${item.message}`)
            }
          }

          if (!response.ok && data.failed === 0) {
            results.push(`${collection}: import request failed (${response.status}).`)
          }
        } catch (importError) {
          results.push(
            `${collection}: ${importError instanceof Error ? importError.message : 'Import failed.'}`,
          )
        }

        setImportResults([...results])
      }
    } finally {
      setImporting(false)
    }
  }

  return (
    <section className="mongo-export" aria-labelledby="mongo-export-heading">
      <h3 id="mongo-export-heading">Export</h3>
      <p>Download each selected collection as a JSONL file.</p>
      <fieldset
        className="mongo-export__list"
        disabled={loadingCollections || exporting || importing}
      >
        <legend>Collections to export</legend>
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
        disabled={loadingCollections || exporting || importing || selectedCollections.length === 0}
      >
        {exporting ? 'Exporting...' : 'Export selected'}
      </button>
      <h3>Import</h3>
      <p>
        Choose a JSONL file for each collection. Documents with matching IDs are updated; new
        documents keep their IDs.
      </p>
      <p>
        Upload and authentication collections, such as media and users, need additional data and
        aren&apos;t available for JSONL import.
      </p>
      <fieldset
        className="mongo-export__list"
        disabled={loadingCollections || exporting || importing}
      >
        <legend>Collections to import</legend>
        {importableCollections.map((collection) => (
          <div className="mongo-export__import-item" key={collection}>
            <label className="mongo-export__item">
              <input
                type="checkbox"
                checked={selectedImportCollections.includes(collection)}
                onChange={(event) =>
                  setSelectedImportCollections((selected) =>
                    event.target.checked
                      ? [...selected, collection]
                      : selected.filter((item) => item !== collection),
                  )
                }
              />
              {collection}
            </label>
            {selectedImportCollections.includes(collection) && (
              <input
                type="file"
                accept=".jsonl,.ndjson,application/x-ndjson"
                aria-label={`JSONL file for ${collection}`}
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) {
                    setImportFiles((current) => ({ ...current, [collection]: file }))
                  }
                }}
              />
            )}
          </div>
        ))}
      </fieldset>
      <button
        type="button"
        onClick={handleImport}
        disabled={
          loadingCollections || exporting || importing || selectedImportCollections.length === 0
        }
      >
        {importing ? 'Importing...' : 'Import selected'}
      </button>
      {importResults.length > 0 && (
        <ul className="mongo-export__results" aria-live="polite">
          {importResults.map((result, index) => (
            <li key={`${index}-${result}`}>{result}</li>
          ))}
        </ul>
      )}
      {loadingCollections && <p role="status">Loading collections...</p>}
      {!loadingCollections && collections.length === 0 && <p>No collections are available.</p>}
      {!loadingCollections && importableCollections.length === 0 && (
        <p>No collections are available for JSONL import.</p>
      )}
      {error && (
        <p className="mongo-export__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

export default MongoExport
