import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let message = 'Beklenmeyen bir uygulama veya veri bağlantısı hatası oluştu.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.error) {
        message = `Veri erişim hatası: ${parsed.error}`;
      }
    } catch {
      if (error?.message) {
        message = error.message;
      }
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Broker Academy ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0E11] text-[#EAECEF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#181A20] border border-[#2B3139] rounded-2xl p-6 space-y-4 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F6465D]/15 border border-[#F6465D]/40 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-[#F6465D]" />
            </div>
            <h2 className="font-display font-bold text-lg text-white">
              Bağlantı veya Yetki Hatası
            </h2>
            <p className="text-xs text-[#848E9C] leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="w-full py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Platformu Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
