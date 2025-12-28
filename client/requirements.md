## Packages
idb | IndexedDB wrapper for offline storage
framer-motion | Smooth animations for UI elements
lucide-react | Beautiful icons
date-fns | Date formatting

## Notes
Offline-first architecture:
- Primary data source is IndexedDB (using 'idb')
- Sync mechanism pushes local data to API when online
- File uploads are converted to Base64 and stored locally first
- Export/Import functionality handles JSON dumps of the local store
