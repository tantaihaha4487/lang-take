# LangTake 📸🌍

LangTake is a language learning application that allows you to take pictures of objects and identify them in your target language using Google AI.

## Features

- **Capture & Identify**: Take photos or upload images to identify objects
- **Multi-language Support**: Choose from various target languages (English, Japanese, Spanish, French, German, Chinese, Thai)
- **Text-to-Speech**: Listen to the pronunciation of the identified object
- **History Album**: View your collection of identified objects
- **Premium UI**: Built with TailwindCSS, DaisyUI, and Framer Motion for a smooth, responsive experience
- **Fully Responsive**: Works seamlessly on mobile and desktop devices

## Tech Stack

- **Framework**: Next.js 16.0.8
- **Runtime**: Bun 1.3.0 (for Docker) / Node.js 20+ or Bun (for local dev)
- **Styling**: TailwindCSS v4 + DaisyUI
- **Animations**: Framer Motion
- **Database**: MongoDB
- **AI**: Google Gemini (Generative AI)
- **Camera**: React Webcam

## Prerequisites

- Node.js 20+ or Bun (for local development)
- Docker & Docker Compose **OR** Podman & Podman Compose (for containerized setup)
- MongoDB (if running locally without Docker/Podman)
- Google Gemini API Key ([Get it here](https://aistudio.google.com/))

## Setup Options

### Option 1: Docker Setup (Recommended)

This is the easiest way to get started. Docker will handle MongoDB and the application automatically.

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd lang-take
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

3. **Build and run with Docker Compose**:
   ```bash
   docker-compose up -d
   ```

4. **Access the application**:
   - Open [http://localhost:3000](http://localhost:3000)
   - MongoDB will be running on `localhost:27017`

5. **Stop the application**:
   ```bash
   docker-compose down
   ```

6. **View logs**:
   ```bash
   docker-compose logs -f app
   ```

### Option 1b: Podman Setup (Alternative to Docker)

If you prefer using Podman instead of Docker:

> **Note**: Podman requires the podman socket to be active for `docker-compose` compatibility.
> Run `systemctl --user enable --now podman.socket` to start it.

1. **Install Podman and Podman Compose**:
   ```bash
   # On Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install podman podman-compose
   
   # On Fedora
   sudo dnf install podman podman-compose
   
   # On macOS
   brew install podman podman-compose
   
   # Or install podman-compose via pip
   pip install podman-compose
   ```

2. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd lang-take
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Build and run with Podman Compose**:
   ```bash
   podman-compose up -d
   
   # Or use the provided wrapper script
   ./podman-compose.sh up -d
   ```

5. **Access the application**:
   - Open [http://localhost:3000](http://localhost:3000)
   - MongoDB will be running on `localhost:27017`

6. **Stop the application**:
   ```bash
   podman-compose down
   ```

7. **View logs**:
   ```bash
   podman-compose logs -f app
   ```

### Option 2: Local Development Setup

If you prefer to run the application locally without Docker:

1. **Install dependencies**:
   ```bash
   npm install
   # or
   bun install
   ```

2. **Set up MongoDB**:
   - Install MongoDB locally, or
   - Use a cloud MongoDB service (MongoDB Atlas)

3. **Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/langtake
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash-lite  # Optional, defaults to gemini-2.5-flash-lite
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   # or
   bun dev
   ```

5. **Open the app**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Production Build

### Local Production Build

```bash
npm run build
npm start
```

### Docker Production Build

```bash
docker-compose up -d --build
```

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGODB_URI` | MongoDB connection string | Yes | `mongodb://localhost:27017/langtake` |
| `GEMINI_API_KEY` | Google Gemini API key | Yes | - |
| `GEMINI_MODEL` | Gemini model to use for image recognition | No | `gemini-2.5-flash-lite` |

### Available Gemini Models

- `gemini-2.5-flash-lite` - Fastest, lowest cost (Default)
- `gemini-flash-latest` - Latest flash model
- `gemini-1.5-flash` - Stable flash model
- `gemini-1.5-pro` - More accurate but slower

## Project Structure

```
lang-take/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   └── process-image/ # Image processing endpoint
│   ├── album/             # Album page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── CameraView.tsx     # Main camera component
│   └── NavBar.tsx         # Navigation bar
├── lib/                   # Utility libraries
│   ├── models/            # MongoDB models
│   ├── mongodb.ts         # Database connection
│   └── languages.ts       # Language utilities
├── public/                # Static files
│   └── uploads/           # Uploaded images
├── Dockerfile             # Docker configuration
├── docker-compose.yml     # Docker Compose configuration
└── next.config.ts         # Next.js configuration
```

## Usage

1. **Select Target Language**: Choose your desired language from the dropdown
2. **Enable Camera**: Grant camera permissions when prompted
3. **Take a Photo**: Click the camera button or upload an image
4. **Identify**: Click "Identify" to process the image
5. **Listen**: Use the speaker button to hear the pronunciation
6. **View History**: Navigate to the Album page to see your saved items

## Camera Access

- **HTTPS Required**: Camera access requires HTTPS or localhost
- **Mobile Devices**: Use the rear camera by default
- **Upload Alternative**: If camera access is denied, use the upload button

## Troubleshooting

### Camera Not Working
- Ensure you're using HTTPS or localhost
- Check browser permissions for camera access
- Try using the upload button instead

### MongoDB Connection Issues
- Verify MongoDB is running: `docker-compose ps` (Docker) or `mongosh` (local)
- Check the `MONGODB_URI` in `.env.local`

### API Rate Limits
- The Gemini API has rate limits
- Wait a minute if you see a 429 error
- Consider upgrading your API quota

### Build Errors
- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## Docker/Podman Commands Reference

### Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Rebuild and start
docker-compose up -d --build

# View logs
docker-compose logs -f

# View app logs only
docker-compose logs -f app

# Access MongoDB shell
docker-compose exec mongodb mongosh langtake

# Remove all data (including database)
docker-compose down -v
```
### Podman commands

```bash
podman run -d --name langtake-app -p 3000:3000 --env-file .env -v ./public/uploads:/app/public/uploads:Z --userns=keep-id langtake-app
```

## Development

### Adding New Languages

Edit `lib/languages.ts` to add language codes and update the dropdown in `components/CameraView.tsx`.

### Modifying the UI

- Global styles: `app/globals.css`
- Component styles: Inline Tailwind classes
- Theme: DaisyUI configuration in `tailwind.config.ts`

## Notes

- Ensure you have a valid Gemini API key from [Google AI Studio](https://aistudio.google.com/)
- The app uses `gemini-flash-latest` model for image recognition
- Uploaded images are stored in `public/uploads/`
- Database records include image URL, subject name, and language

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
