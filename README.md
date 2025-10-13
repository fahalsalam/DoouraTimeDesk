# Dooura TimeDesk

A production-ready Electron desktop application for Windows that enables employee time tracking with screenshot monitoring and Windows Service control.

## Features

- **Time Tracking**: Check in/out, manage breaks, and lunch periods
- **Screenshot Monitoring**: Automatic desktop capture every 2 minutes (configurable)
- **Windows Service Control**: Start/stop/pause/resume services via Scheduled Tasks
- **Upload Integration**: Screenshot upload to configurable API endpoints
- **API Integration**: All data operations handled via external APIs
- **Modern UI**: Built with React, TypeScript, and TailwindCSS

## Tech Stack

- **Electron** - Cross-platform desktop app framework
- **React 18** - UI framework with TypeScript
- **Vite** - Build tool for the renderer process
- **TailwindCSS** - Utility-first CSS framework
- **shadcn/ui** - Modern UI component library
- **File-based storage** - JSON files for settings and configuration
- **Framer Motion** - Smooth animations

## Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Windows 10/11

### Development Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd DoouraTimeDesk
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

### Building for Production

1. Build the application:
```bash
npm run build
```

2. Create Windows installer:
```bash
npm run dist:win
```

## Configuration

### Windows Service Setup

The application controls Windows Services through Scheduled Tasks. Create the following tasks during installation:

- `DoouraTimeStart` - Starts the service
- `DoouraTimeStop` - Stops the service  
- `DoouraTimePause` - Pauses the service
- `DoouraTimeResume` - Resumes the service

### Screenshot Upload API

Configure the upload endpoint in Settings. The API should accept:

**Endpoint**: `POST /upload` (configurable)

**Headers**:
- `Content-Type: multipart/form-data`
- `Authorization: Bearer <token>` (if configured)

**Form Data**:
- `file` - Screenshot image (JPEG format)
- `employeeId` - Employee identifier
- `deviceId` - Device identifier
- `timestamp` - ISO timestamp of capture

**Example cURL**:
```bash
curl -X POST "https://api.example.com/upload" \
  -H "Authorization: Bearer your-token" \
  -F "file=@screenshot.jpg" \
  -F "employeeId=emp-123" \
  -F "deviceId=device-456" \
  -F "timestamp=2024-01-01T12:00:00Z"
```

## Usage

### Time Tracking

1. **Check In**: Start your work session
2. **Break**: Take short breaks (pauses service)
3. **Lunch**: Take lunch break (pauses service)
4. **Check Out**: End your work session

### Screenshot Monitoring

- Screenshots are captured automatically every 2 minutes (configurable)
- Images are stored locally in `userData/screenshots/YYYY/MM/DD/`
- Screenshots are immediately uploaded to configured API endpoint
- No local database - all data operations via API

### Service Control

The application automatically controls your Windows Service based on time tracking events:
- **Check In** → Start service
- **Break/Lunch** → Pause service
- **Check Out** → Stop service

## File Structure

```
src/
├── main/                 # Electron main process
│   ├── index.ts         # Main entry point
│   └── services/        # Core services
│       ├── settings.ts  # Configuration management (JSON files)
│       ├── service-control.ts  # Windows Service control
│       └── screenshot.ts # Screenshot capture service
├── preload/             # Preload script
│   └── index.ts         # IPC bridge
├── renderer/            # React application
│   ├── components/      # UI components
│   ├── pages/          # Application pages
│   ├── hooks/          # Custom React hooks
│   └── lib/            # Utility functions
└── types/              # TypeScript definitions
    └── index.ts        # Shared types
```

## API Reference

### IPC Methods

The application exposes the following methods via `window.app`:

#### Settings
- `getSettings()`: Get current application settings
- `saveSettings(settings)`: Update application settings

#### Time Tracking
- `logEvent(event)`: Record a time tracking event (handled via API)
- `getEvents(limit, offset)`: Retrieve recent events (returns empty array - handled via API)
- `getCurrentSession()`: Get current active session (returns null - handled via API)

#### Service Control
- `getServiceStatus()`: Check Windows Service status
- `startService()`: Start the service
- `stopService()`: Stop the service
- `pauseService()`: Pause the service
- `resumeService()`: Resume the service

#### Screenshot Capture
- `capture.start()`: Start screenshot monitoring
- `capture.stop()`: Stop screenshot monitoring
- `capture.snapshotNow()`: Take immediate screenshot
- `capture.status()`: Get capture status

## Privacy & Security

- Screenshots are only captured when explicitly enabled
- All data is stored locally by default
- Upload requires explicit configuration
- No keystroke logging or sensitive data capture
- First-run privacy dialog explains screenshot functionality

## Troubleshooting

### Service Control Issues
- Ensure Scheduled Tasks are created with proper permissions
- Check Windows Event Viewer for task execution logs
- Verify service names match configuration

### Screenshot Upload Failures
- Check network connectivity
- Verify API endpoint configuration
- Review authentication settings
- Check upload logs in History tab

### Performance Issues
- Reduce screenshot capture frequency
- Enable JPEG compression
- Clean up old screenshots
- Monitor disk space usage

## Development

### Adding New Features

1. Update types in `src/types/index.ts`
2. Add IPC handlers in `src/main/index.ts`
3. Expose methods in `src/preload/index.ts`
4. Create UI components in `src/renderer/components/`
5. Add pages in `src/renderer/pages/`

### Testing

```bash
npm run type-check  # TypeScript validation
npm run lint        # ESLint checks
npm run build       # Production build test
```

## License

MIT License - see LICENSE file for details.

## Support

For issues and feature requests, please use the GitHub issue tracker.
