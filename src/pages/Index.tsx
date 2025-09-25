import Piano from "@/components/Piano";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
              Hemanth's Virtual Orchestra
            </h1>
            <p className="text-muted-foreground">
              Play beautiful music with multiple instruments using your computer keyboard
            </p>
          </div>
        </div>
      </header>

      {/* Main Piano Interface */}
      <main className="container mx-auto px-4 py-8">
        <Piano />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-muted-foreground">
          <p>Built with React, Tailwind CSS, and Tone.js • Multiple virtual instruments at your fingertips</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
