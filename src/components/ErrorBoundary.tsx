import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF7EE] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-3xl bg-white border-2 border-rose-300 p-8 text-center space-y-4 shadow-md">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-100 text-rose-700">
              <AlertTriangle className="w-8 h-8" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900">
              Gangguan Sambungan Pangkalan Data
            </h1>
            <p className="text-base text-stone-700 leading-relaxed">
              Maaf, terdapat masalah kebenaran atau capaian data semasa memuatkan maklumat. Sila muat semula halaman atau log masuk semula.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-base cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Muat Semula Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
