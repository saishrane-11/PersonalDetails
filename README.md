# Public Document Vault (Offline-First)

A simple, secure, and offline-first web application for sharing public documents. This app acts as a shared board where anyone can upload documents that are visible to everyone.

## Features

- **Offline-First Architecture**: Powered by IndexedDB, the app works fully offline after the first load. All uploaded documents are stored locally in your browser.
- **Public Access**: No authentication required. Anyone can upload and view documents.
- **Search**: Easily find documents by name or uploader name using the integrated search bar.
- **Import/Export**: Share your data across devices by exporting your vault as a JSON file and importing it elsewhere.
- **Server Sync**: Optional backup feature to sync your local documents to a central server when internet is available.
- **Simple UI**: A clean, single-page application built with modern web standards.

## Technologies Used

- **Frontend**: React, Tailwind CSS, Shadcn UI, Framer Motion, Lucide Icons, and `idb` for IndexedDB management.
- **Backend**: Node.js with Express and Drizzle ORM.
- **Database**: PostgreSQL (for server-side backups).

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd public-document-vault
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the environment:
   Ensure you have a `DATABASE_URL` environment variable pointing to your PostgreSQL database.

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5000`.

## Usage

### Uploading a Document
- Click the "Upload" button.
- Enter your name and the document name.
- Select a file (PDF or Image).
- The document will be saved locally to your browser's IndexedDB.

### Searching
- Use the search bar at the top to filter documents by their name or the person who uploaded them.

### Syncing
- Click the "Sync" button to back up your local documents to the server. Note: This requires an active internet connection.

### Data Portability
- **Export**: Click "Export Data" to download all your documents as a single JSON file.
- **Import**: Click "Import Data" to load documents from a previously exported JSON file.

## Project Structure

- `client/`: Frontend React application.
- `server/`: Backend Express server and API routes.
- `shared/`: Shared Zod schemas and API route definitions.

## License

This project is open-source and available under the MIT License.
