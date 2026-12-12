import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  sectionTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error?.message || 'Errore imprevisto durante il rendering del pannello.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-lg border border-[#9A3412]/30 bg-[#FFF7ED] p-6 text-[#1C1917] shadow-xs dark:border-[#EA580C]/40 dark:bg-[#1C1917] dark:text-[#F3F0E8]"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#9A3412]/10 text-[#9A3412] dark:bg-[#EA580C]/20 dark:text-[#FDBA74]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-serif text-lg font-semibold">
                {this.props.sectionTitle
                  ? `Impossibile visualizzare: ${this.props.sectionTitle}`
                  : 'Si è verificato un errore nella sezione'}
              </h3>
              <p className="mt-1 text-sm text-[#57534E] dark:text-[#CBD5E1]">
                I dati della cronologia restano al sicuro in locale. Puoi
                riprovare a caricare questa vista senza perdere le modifiche.
              </p>
              {this.state.errorMessage && (
                <p className="mt-2 rounded bg-[#FBF9F5] px-2.5 py-1.5 font-mono text-xs text-[#78350F] dark:bg-[#0D1117] dark:text-[#FDBA74]">
                  {this.state.errorMessage}
                </p>
              )}
              <button
                type="button"
                onClick={this.handleRetry}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#D97706] dark:text-[#0D1117] dark:hover:bg-[#F59E0B] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Riprova</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
