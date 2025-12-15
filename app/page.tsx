import NavBar from '@/components/NavBar';
import CameraView from '@/components/CameraView';

export default function Home() {
  return (
    <main className="h-dvh flex flex-col bg-base-200 overflow-hidden">
      <NavBar />
      <div className="container mx-auto px-4 flex-1 flex flex-col items-center min-h-0 pb-4 pt-16">
        <div className="text-center mb-4 flex-none hidden md:block">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-1 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Capture & Learn
          </h1>
          <p className="text-sm md:text-base text-base-content/60">
            Take a photo to identify objects in your target language.
          </p>
        </div>

        <CameraView />
      </div>
    </main>
  );
}
